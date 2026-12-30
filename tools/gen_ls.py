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
🧩 長難句拆解草稿：替「還沒有 ls」的程度挑出候選長句，自動拆成主幹＋修飾語層級，印出來給人挑。

★ 這個工具不會寫入資料。請從印出的候選中挑一句（拆得對的），補上 zh（整句翻譯），
  必要時改 k（類型）或 m（說明），再貼到 levels.<a|b|c>.ls = [ {...} ]。
  格式：{"en": 原句, "p": [[片段, 層級], …], "s": [{"k": 類型, "m": 說明}, …], "zh": 整句翻譯}
  p 的片段接起來要等於 en；層級 0＝主幹，1…＝第幾步加回的修飾語（同一層可以分成好幾段，例如插入語前後）。
  看到主幹不通順（例如 turned X 少了 into Y）、倒裝句、標籤錯的，就換下一個候選。

用法：uv run tools/gen_ls.py            列出所有缺 ls 的程度
      uv run tools/gen_ls.py <文章id>   只看某一篇
"""
import json, glob, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_sv import load, finite, auxes, has_subj, FIN
MONTHS = set("january february march april may june july august september october november december spring summer autumn fall winter morning evening night weekend century decade year years week weeks day days time moment".split())
def prep_zh(c):
    p = c.lower_; o = [x for x in c.children if x.dep_ == "pobj"]; o = o[0] if o else None
    timey = o is not None and (o.like_num or o.lower_ in MONTHS or any(t.like_num or t.lower_ in MONTHS for t in o.subtree))
    if p in ("during","after","before","since","until","till","throughout"): return "時間"
    if p in ("in","on","at","by","within","around") and timey: return "時間"
    if p in ("in","at","on","across","inside","outside","near","under","above","around","along","through","into","onto","over","beyond","between","among","behind"): return "地點、範圍或狀態"
    if p == "by": return "方式（或被動的執行者）"
    if p == "with" or p == "without": return "方式或伴隨的情況"
    if p == "for": return "目的或對象"
    if p in ("to","toward","towards"): return "方向或對象"
    if p == "from": return "來源或起點"
    if p in ("about","on","regarding"): return "主題"
    if p in ("despite",): return "讓步（儘管）"
    if p in ("like","as","than","unlike"): return "比較或身分"
    if p in ("because","due"): return "原因"
    return "細節"
def label(c):
    d, doc = c.dep_, c.doc
    first = doc[c.left_edge.i]
    if d == "relcl":
        if any(t.tag_=="TO" for t in c.children) and not has_subj(c): return "不定詞片語", f"to V 修飾名詞 {c.head.text}"
        return "關係子句", f"修飾前面的名詞 {c.head.text}"
    if d == "appos": return "同位語", f"補充說明 {c.head.text} 是誰／是什麼"
    if d == "prep":
        h = c.head
        if h.pos_ in ("NOUN","PROPN","PRON","NUM"): return "介系詞片語", f"修飾名詞 {h.text}"
        if h.pos_ in ("ADJ",): return "介系詞片語", f"補充形容詞 {h.text}"
        return "介系詞片語", f"補充動作 {h.text} 的{prep_zh(c)}"
    if d in ("acl","advcl","relcl") and first.lower_ == "that" and c.head.pos_ in ("NOUN","PROPN") and d != "relcl" or (d in ("advcl","acl") and doc[max(0,c.left_edge.i-1)].text == ":" and first.lower_ in ("that","whether")):
        return "同位語子句", "that 子句說明前面名詞的內容"
    if d == "acl":
        if any(t.tag_=="TO" for t in c.children): return "不定詞片語", f"to V 修飾名詞 {c.head.text}"
        if c.tag_ == "VBG": return "分詞片語", f"V-ing 主動修飾名詞 {c.head.text}"
        if c.tag_ == "VBN": return "分詞片語", f"p.p. 被動修飾名詞 {c.head.text}"
        if has_subj(c): return "關係子句", f"修飾前面的名詞 {c.head.text}"
        return "修飾語", f"修飾名詞 {c.head.text}"
    if d == "advcl":
        mk = [t for t in c.children if t.dep_ in ("mark","advmod") and t.i < c.i and t.i == c.left_edge.i]
        if has_subj(c) or any(t.tag_ in FIN for t in [c]+auxes(c)):
            w = first.lower_
            return "副詞子句", f"說明主要子句的{MARKZH.get(w,'背景')}（{first.text}…）"
        if c.tag_ in ("VBG","VBN") : return "分詞構句", "省略主詞的副詞子句，補充背景或伴隨動作"
        if any(t.tag_=="TO" for t in c.children): return "不定詞片語", "to V 說明目的"
        return "副詞片語", "補充主要子句的背景"
    if d == "npadvmod" or d == "advmod": return "副詞片語", f"補充 {c.head.text} 的時間、程度或方式"
    if d == "parataxis": return "插入語", "插在句中的補充說明，拿掉不影響主幹"
    if d == "conj": return "對等子句", f"用 {', '.join(t.text for t in c.head.children if t.dep_=='cc') or '逗號'} 連接的另一個子句"
    return None, None
STEP_DEPS = {"relcl","appos","prep","acl","advcl","npadvmod","advmod","parataxis","conj"}
def is_step(c):
    if c.dep_ not in STEP_DEPS: return False
    n = c.right_edge.i - c.left_edge.i + 1
    if c.dep_ in ("advmod","npadvmod") and (n < 2 or c.head.pos_ in ("ADJ","ADV")): return False
    if c.dep_ == "prep":
        if n < 2: return False
        if c.lower_ == "of" and c.head.pos_ in ("NOUN","PROPN","PRON","NUM","ADJ","DET"): return False   # the work of …：名詞補語留在主幹
        h = c.head
        prt = [x for x in h.children if x.dep_ == "prt"]
        if prt and c.i == prt[0].i + 1: return False   # stay out of / look forward to
        if h.pos_ in ("VERB","AUX") and c.i == h.i + 1 and not any(x.dep_ in ("dobj","attr","acomp","prt") for x in h.children): return False  # depend on / look at
        if h.lemma_ == "be" and not any(x.dep_ in ("attr","acomp") for x in h.children): return False
    if c.dep_ == "conj": return c.pos_ in ("VERB","AUX") and has_subj(c)
    if c.dep_ == "acl" and (n < 2 or not (c.tag_ in ("VBG","VBN") or any(t.tag_=="TO" for t in c.children) or has_subj(c) or c.left_edge.lower_ == "that")): return False
    return True
PUN = {",","—","–","(",")",";",":"}
def analyze(sent, maxsteps=5):
    doc = load()(sent)
    roots = [t for t in doc if t.dep_ == "ROOT"]
    if len(roots) != 1: return None
    root = roots[0]
    subj = [c for c in root.children if c.dep_ in ("nsubj","nsubjpass","expl")]
    if not subj or subj[0].i > root.i or any(a.i < subj[0].i for a in auxes(root)): return None   # 倒裝、問句：主幹不好看
    layer = [0]*len(doc); steps = []   # steps[i] = (token, depth, parent)
    def assign(t, sid):
        layer[t.i] = sid
        for c in t.children: walk(c, sid)
    def walk(c, sid, depth=0):
        if is_step(c) and len(steps) < 12:
            steps.append([c, sid]); my = len(steps)
            assign(c, my)
            if c.dep_ == "conj":
                for x in c.head.children:
                    if x.dep_ == "cc" and c.head.i < x.i < c.i: layer[x.i] = my
        else:
            assign(c, sid)
    for c in root.children: walk(c, 0)
    if not steps: return None
    # depth of each step
    depth = {}
    def dep_of(i):
        if i == 0: return 0
        if i in depth: return depth[i]
        depth[i] = dep_of(steps[i-1][1]) + 1; return depth[i]
    for i in range(1, len(steps)+1): dep_of(i)
    def size(i): return sum(1 for j,l in enumerate(layer) if l == i and not doc[j].is_punct)
    alive = list(range(1, len(steps)+1))
    def fold(v):
        par = steps[v-1][1]
        for j in range(len(layer)):
            if layer[j] == v: layer[j] = par
        for k in alive:
            if steps[k-1][1] == v: steps[k-1][1] = par
        alive.remove(v)
    def fold_into(v):   # v 的子步驟都併回 v
        for k in list(alive):
            if steps[k-1][1] == v:
                fold_into(k)
                for j in range(len(layer)):
                    if layer[j] == k: layer[j] = v
                alive.remove(k)
    for v in list(alive):   # 自己只剩一個字的步驟（Coming …）：把裡面的子步驟併回來
        if v in alive and size(v) < 2: fold_into(v)
    for v in list(alive):   # 最多兩層
        if v in alive and depth[v] > 2: fold(v)
    while len(alive) > maxsteps:
        v = max(alive, key=lambda i: (depth[i], -size(i)))
        fold(v)
    # punctuation: comma/dash right before a step piece belongs to it; sentence-final punct stays core
    for i, t in enumerate(doc):
        if t.text in PUN and layer[i] == 0 and i+1 < len(doc) and layer[i+1] != 0 and doc[i+1].text not in PUN:
            layer[i] = layer[i+1]
    if doc[-1].is_punct: layer[-1] = 0
    # pieces
    pieces = []
    for t in doc:
        txt = t.text_with_ws
        if pieces and pieces[-1][1] == layer[t.i]: pieces[-1][0] += txt
        else: pieces.append([txt, layer[t.i]])
    # 讓空白跟著前一片：把每片尾端空白移到下一片開頭之前不影響拼接
    # 主幹片段開頭的逗號／破折號歸給前一個修飾語，結尾的歸給後一個（插入語的成對標點不留在主幹）
    for i in range(len(pieces)):
        if pieces[i][1] != 0: continue
        if i > 0 and pieces[i-1][1] != 0:
            m = re.match(r'^\s*[,—–]\s*', pieces[i][0])
            if m and m.end() < len(pieces[i][0]): pieces[i-1][0] += m.group(0); pieces[i][0] = pieces[i][0][m.end():]
        if i+1 < len(pieces) and pieces[i+1][1] != 0:
            m = re.search(r'\s*[—–]\s*$', pieces[i][0])
            if m and m.start() > 0: pieces[i+1][0] = m.group(0).lstrip() + pieces[i+1][0]; pieces[i][0] = pieces[i][0][:m.start()] + (" " if m.group(0).startswith(" ") else "")
    pieces = [p for p in pieces if p[0]]
    merged = []
    for p in pieces:
        if merged and merged[-1][1] == p[1]: merged[-1][0] += p[0]
        else: merged.append(p)
    pieces = merged
    if "".join(p[0] for p in pieces) != sent: return None
    order = sorted(alive, key=lambda i: (depth[i], steps[i-1][0].left_edge.i))
    ren = {old: n+1 for n, old in enumerate(order)}; ren[0] = 0
    pieces = [[p[0], ren[p[1]]] for p in pieces]
    st = []
    for old in order:
        k, m = label(steps[old-1][0])
        if not k: return None
        st.append({"k": k, "m": m})
    core = "".join(p[0] for p in pieces if p[1] == 0)
    return {"en": sent, "p": pieces, "s": st, "core": core, "n": len([t for t in doc if not t.is_punct])}

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEG = r'''const seg=new Intl.Segmenter("en",{granularity:"sentence"});let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const x=JSON.parse(s);process.stdout.write(JSON.stringify(x.map(p=>Array.from(seg.segment(p),t=>t.segment.trim()).filter(Boolean))));});'''
def bracket(a): return ''.join(p[0] if p[1] == 0 else f"[{p[1]} {p[0].rstrip()}]" + (' ' if p[0].endswith(' ') else '') for p in a['p'])
def main():
    only = sys.argv[1] if len(sys.argv) > 1 else None
    for f in sorted(glob.glob(os.path.join(REPO, 'readings', '*.json'))):
        for r in json.load(open(f, encoding='utf-8')):
            if only and r['id'] != only: continue
            for k, L in r['levels'].items():
                if L.get('ls') and not only: continue
                paras = json.loads(subprocess.run(['node', '-e', SEG], input=json.dumps(L['text']), capture_output=True, text=True).stdout)
                avoid = {t['en'] for t in L.get('tr', [])} | {t['en'] for t in L.get('gt', [])}
                lo, hi = (10, 35) if k == 'a' else (15, 45)
                cands = []
                for ss in paras:
                    for s in ss:
                        if s in avoid or s.endswith('?') or ';' in s or re.search(r"[\"“”‘]|(^|\s)'|'(\s|[,.])", s): continue
                        if not lo <= len(s.split()) <= hi: continue
                        a = analyze(s)
                        if not a or len(a['s']) < (1 if k == 'a' else 2): continue
                        a['score'] = sum(1 if x['k'] in ('介系詞片語', '副詞片語') else 3 for x in a['s']) + a['n'] / 8
                        cands.append(a)
                cands.sort(key=lambda a: -a['score'])
                print(f"\n===== {r['id']} / {k}（{len(cands)} 個候選，列前 3）")
                for a in cands[:3]:
                    print(bracket(a)); print('   ', ' '.join(f"{i+1}{x['k']}" for i, x in enumerate(a['s'])))
                    print('   ', json.dumps({"en": a['en'], "p": a['p'], "s": a['s'], "zh": ""}, ensure_ascii=False))

if __name__ == '__main__':
    main()
