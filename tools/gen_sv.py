# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = [
#   "spacy>=3.8,<3.9",
#   "spacy-curated-transformers>=0.3,<0.4",
#   "torch<2.8",
#   "en_core_web_trf @ https://github.com/explosion/spacy-models/releases/download/en_core_web_trf-3.8.0/en_core_web_trf-3.8.0-py3-none-any.whl",
# ]
# ///
"""
🟦🟥 句子結構（主詞／動詞）標註：levels.<a|b|c>.sx

文章頁的「🟦🟥 顯示句子結構」按鈕用這份資料，把每個子句的主詞塗藍底、動詞塗紅底。
用 spaCy en_core_web_trf 做依存句法分析，再套教學用的規則：
  - 每個有限子句（含關係子句、名詞子句、副詞子句）都標主詞與動詞；不定詞、分詞片語不標。
  - 動詞含助動詞與緊接的介副詞（will have gone、cannot get、lining up）；中間夾 not／副詞就分段標。
  - have to＋原形 整段算動詞；There is/are 標後面的真主詞；祈使句只有動詞。
  - 主詞標整個名詞片語（含 of／介系詞修飾），但關係子句、逗號隔開的插入語、同位語另外處理。
  - 名詞子句當主詞（What he said / That this happens）整段塗藍，裡面不再細分。

格式：sx = {"h": 內文雜湊前 8 碼, "p": ["S0-5 V6-9 …", …]}，p 跟 text 一段對一段，
數字是該段文字的 UTF-16 位置（JS 字串位置），[起, 迄)。內文改過 h 就對不上，build_readings.py --check 會擋。

用法（第一次會自動下載 spaCy 與模型，約 1 GB，之後用快取）：
    uv run tools/gen_sv.py           只補沒有 sx 或內文改過的程度
    uv run tools/gen_sv.py --all     全部重算
"""
import glob, hashlib, json, os, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(REPO, 'readings')

def text_hash(paras):
    return hashlib.sha1('\n'.join(paras).encode('utf-8')).hexdigest()[:8]
FIN = {"VBD","VBP","VBZ","MD"}
SUBJ = {"nsubj","nsubjpass","csubj","csubjpass"}
PRUNE = {"parataxis","ccomp"}
FINPRUNE = {"relcl","advcl","acl"}
TIMEW = {"today","now","yesterday","tonight","tomorrow","ago","then","alone"}
AUXL = {"be","have","do","will","would","can","could","may","might","must","shall","should","ought","'d","'ll"}
NONFIN_DEP = {"advcl","acl","xcomp","amod","npadvmod","pcomp","oprd","dep","appos","attr","dobj","pobj","nsubj","nsubjpass","csubj"}
EDGE = {",",";",":","—","–","-"}
nlp = None
def load():
    global nlp
    if nlp is None:
        import spacy
        nlp = spacy.load("en_core_web_trf", disable=["ner"])
    return nlp

def auxes(v):
    return [c for c in v.children if c.dep_ in ("aux","auxpass") and c.tag_!="TO" and c.lemma_.lower() in AUXL]
def chain(v):
    return sorted(auxes(v) + [v], key=lambda t:t.i)
def has_subj(v):
    return any(c.dep_ in SUBJ or c.dep_=="expl" for c in v.children)

def finite(v):
    ch = chain(v)
    if not has_subj(v) and not auxes(v) and v.dep_ in NONFIN_DEP: return False
    if any(t.tag_ in FIN for t in ch): return True
    if v.dep_ == "conj" and not auxes(v) and v.tag_ in ("VB","VBN","VBG"):
        h = v.head   # 共用前面的助動詞：could film, print and show
        while h.pos_ in ("VERB","AUX"):
            if finite(h) and (auxes(h) or (h.tag_=="VBP" and v.tag_=="VB")): return True
            if h.dep_ != "conj" or has_subj(h): break
            h = h.head
    # imperative: sentence root, base form, no subject
    if v.dep_ == "ROOT" and v.tag_ == "VB" and not any(c.dep_ in SUBJ or c.dep_=="expl" for c in v.children):
        return True
    return False

def runs(toks):
    out, cur = [], []
    for t in toks:
        if cur and t.i != cur[-1].i + 1: out.append(cur); cur = []
        cur.append(t)
    if cur: out.append(cur)
    return out

def isfinclause(c):
    return c.pos_ in ("VERB","AUX") and (has_subj(c) or any(t.tag_ in FIN for t in chain(c)))
def subj_span(s):
    keep = set(); doc = s.doc
    cs = s.dep_ in ("csubj","csubjpass")
    def walk(t):
        keep.add(t.i)
        for c in t.children:
            if c.dep_ in PRUNE and not cs: continue
            if c.dep_ in FINPRUNE and isfinclause(c) and not cs: continue
            if c.dep_ == "npadvmod" and c.lower_ in TIMEW and c.i > t.i: continue
            if c.i > t.i and c.dep_ not in ("conj","cc","punct") and c.left_edge.i > 0 and doc[c.left_edge.i-1].text in (",","—","–","(") : continue
            if c.dep_ == "appos" and any(doc[k].text == "," for k in range(min(t.i,c.left_edge.i), max(t.i,c.left_edge.i))): continue
            walk(c)
    walk(s)
    for k in range(1, len(doc)-1):   # hyphens / quotes sandwiched inside the phrase
        if doc[k].is_punct and k-1 in keep and k+1 in keep: keep.add(k)
    lo = hi = s.i
    while lo-1 in keep: lo -= 1
    while hi+1 in keep: hi += 1
    while lo < hi and (doc[lo].text in EDGE or doc[lo].dep_ in ("cc","preconj")): lo += 1
    while hi > lo and (doc[hi].text in EDGE or doc[hi].dep_ == "cc"): hi -= 1
    return doc[lo], doc[hi]

def analyze(text):
    doc = load()(text)
    spans = []   # (start,end,type)
    sup = set()  # tokens inside a clausal subject: no inner marks
    for v in doc:
        for c in v.children:
            if c.dep_ in ("csubj","csubjpass"): sup |= set(range(c.left_edge.i, c.right_edge.i+1))
    for v in doc:
        if v.i in sup: continue
        fake = v.dep_ in ("aux","auxpass") and v.tag_ != "TO" and v.lemma_.lower() not in AUXL and v.tag_ in FIN
        if v.pos_ not in ("VERB","AUX") or (v.dep_ in ("aux","auxpass") and not fake): continue
        if not fake and not finite(v): continue
        ch = chain(v)
        # glue contracted negation (cannot / can't / don't)
        extra = [c for c in v.children if c.dep_=="neg" and c.i>0 and doc[c.i-1] in ch and not doc[c.i-1].whitespace_]
        extra += [c for c in v.children if c.dep_=="prt" and c.i==v.i+1]
        if v.lemma_ == "have" and not auxes(v) or (v.lemma_=="have" and v.tag_ in FIN):
            for x in v.children:
                if x.dep_ == "xcomp" and x.i > v.i and doc[v.i+1].tag_ == "TO" and doc[v.i+1].head == x:
                    extra += [doc[v.i+1]] + [t for t in chain(x) if t.i > v.i]
        for r in runs(sorted(set(ch+extra), key=lambda t:t.i)):
            spans.append((r[0].idx, r[-1].idx+len(r[-1]), "V"))
        subs = [c for c in (v.head if fake else v).children if c.dep_ in SUBJ]
        if not subs and any(c.dep_=="expl" for c in v.children):
            subs = [c for c in v.children if c.dep_=="attr"][:1]
        for s in subs:
            a, b = subj_span(s)
            spans.append((a.idx, b.idx+len(b), "S"))
    # resolve overlaps: keep shorter spans, V wins ties
    spans = sorted(set(spans), key=lambda x:(x[1]-x[0], x[2]!="V"))
    out = []
    for sp in spans:
        if any(not (sp[1] <= o[0] or sp[0] >= o[1]) for o in out): continue
        out.append(sp)
    return sorted(out)

def u16(s, i):   # Python 字元位置 → JS（UTF-16）位置
    return len(s[:i].encode('utf-16-le')) // 2

def para_spec(p):
    return ' '.join(f'{t}{u16(p, a)}-{u16(p, b)}' for a, b, t in analyze(p))

def main():
    redo = '--all' in sys.argv
    n_lv = 0
    for path in sorted(glob.glob(os.path.join(DIR, '*.json'))):
        rs = json.load(open(path, encoding='utf-8')); changed = False
        for r in rs:
            for k, L in (r.get('levels') or {}).items():
                paras = L.get('text') or []
                h = text_hash(paras)
                if not redo and (L.get('sx') or {}).get('h') == h: continue
                L['sx'] = {'h': h, 'p': [para_spec(p) for p in paras]}
                changed = True; n_lv += 1
                print(f'  {r.get("id")}/{k}', flush=True)
        if changed:
            with open(path, 'w', encoding='utf-8') as f:   # 跟 build_readings.py 一樣：一行一篇
                f.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rs) + '\n]\n')
    print(f'句子結構 sx：更新 {n_lv} 個程度' if n_lv else '句子結構 sx：都是最新的')

if __name__ == '__main__':
    main()
