# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = [
#   "spacy>=3.8,<3.9",
#   "spacy-curated-transformers>=0.3,<0.4",
#   "torch<2.8",
#   "transformers<4.40",
#   "fastcoref>=2.1,<3",
#   "en_core_web_trf @ https://github.com/explosion/spacy-models/releases/download/en_core_web_trf-3.8.0/en_core_web_trf-3.8.0-py3-none-any.whl",
# ]
# ///
"""
🔗 指涉＆連接詞標註：levels.<a|b|c>.cr

文章頁的「🔗 指涉・連接詞」按鈕用這份資料：
  - 連接詞（However、because、for example、as a result…）依功能分七類上色：
    t 轉折　c 因果　a 補充　e 舉例　s 時間順序　f 條件　z 總結
    用 spaCy en_core_web_trf 的句法分析排除非連接用法（so big、the first time、since 2010 不算因果…）。
  - 代名詞（it／they／them／their／its／he／she／his／her／him、this／these／those、
    關係代名詞 which／who／that／where…）找出它指的名詞片語，學生點代名詞再去文章裡找它指誰。
    人稱代名詞與指示代名詞用 LingMess 指涉解析模型（fastcoref）；關係代名詞直接看 spaCy 的關係子句修飾哪個名詞。
    找不到前面的先行詞（指後面、虛主詞 It is important to…）就不標。

格式：cr = {"h": 內文雜湊前 8 碼,
            "c": ["起-迄:類別 …", …],                       一段一個字串，同 sx
            "r": [[段, 起, 迄, [[段, 起, 迄], …]], …]}       代名詞位置＋可接受的先行詞（第一個是顯示用的答案）
數字都是 UTF-16 位置（JS 字串位置），[起, 迄)。內文改過 h 就對不上，build_readings.py --check 會擋。

用法（第一次會下載 spaCy 與 LingMess 模型，約 2.5 GB，之後用快取）：
    uv run tools/gen_cr.py           只補沒有 cr 或內文改過的程度
    uv run tools/gen_cr.py --all     全部重算
    uv run tools/gen_cr.py --show ID 印出某篇的標註（檢查用，不寫檔）
"""
import glob, hashlib, json, logging, os, re, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(REPO, 'readings')
logging.disable(logging.WARNING)
os.environ.setdefault('TOKENIZERS_PARALLELISM', 'false')

def text_hash(paras):
    return hashlib.sha1('\n'.join(paras).encode('utf-8')).hexdigest()[:8]
def u16(s, i):   # Python 字元位置 → JS（UTF-16）位置
    return len(s[:i].encode('utf-16-le')) // 2

nlp = coref = None
def load():
    global nlp, coref
    if nlp is None:
        import spacy
        nlp = spacy.load("en_core_web_trf", disable=["ner"])
        from fastcoref import LingMessCoref
        coref = LingMessCoref(device='cpu', enable_progress_bar=False)
    return nlp, coref

# ───────── 連接詞 ─────────
# 多字連接詞：(小寫字串, 類別)。比對整個 token 序列，先比長的。
MULTI = [
    ("on the other hand", "t"), ("in contrast", "t"), ("even though", "t"), ("in spite of", "t"),
    ("on the contrary", "t"), ("even so", "t"), ("instead of", "t"), ("rather than", "t"),
    ("as a result", "c"), ("because of", "c"), ("due to", "c"), ("thanks to", "c"), ("so that", "c"),
    ("in order to", "c"), ("that is why", "c"), ("that's why", "c"), ("for this reason", "c"),
    ("as a consequence", "c"), ("this is why", "c"), ("which is why", "c"),
    ("in addition to", "a"), ("in addition", "a"), ("as well as", "a"), ("what is more", "a"),
    ("what's more", "a"), ("on top of that", "a"), ("not only", "a"), ("in fact", "a"),
    ("in other words", "a"), ("apart from", "a"), ("as well", "a"),
    ("for example", "e"), ("for instance", "e"), ("such as", "e"),
    ("at first", "s"), ("after that", "s"), ("before that", "s"), ("as soon as", "s"),
    ("at the same time", "s"), ("in the meantime", "s"), ("since then", "s"), ("by then", "s"),
    ("even if", "f"), ("as long as", "f"), ("only if", "f"), ("in case", "f"),
    ("in conclusion", "z"), ("in short", "z"), ("to sum up", "z"), ("all in all", "z"),
    ("in the end", "z"), ("in summary", "z"), ("after all", "z"),
]
MULTI.sort(key=lambda x: -len(x[0].split()))
# 單字連接詞：類別＋允許的依存關係（None＝不限）
SINGLE = {
    "however": ("t", None), "but": ("t", {"cc"}), "yet": ("t", {"cc"}), "although": ("t", {"mark"}),
    "though": ("t", {"mark", "advmod"}), "whereas": ("t", {"mark"}), "nevertheless": ("t", None),
    "nonetheless": ("t", None), "instead": ("t", {"advmod"}), "despite": ("t", {"prep"}),
    "unlike": ("t", {"prep"}), "still": ("t", {"advmod"}),
    "because": ("c", {"mark"}), "so": ("c", {"cc", "advmod", "mark"}), "therefore": ("c", None),
    "thus": ("c", None), "hence": ("c", None), "consequently": ("c", None),
    "also": ("a", {"advmod"}), "moreover": ("a", None), "furthermore": ("a", None),
    "besides": ("a", {"advmod"}), "additionally": ("a", None), "plus": ("a", {"cc"}),
    "including": ("e", {"prep"}),
    "first": ("s", {"advmod"}), "firstly": ("s", None), "second": ("s", {"advmod"}), "secondly": ("s", None),
    "third": ("s", {"advmod"}), "then": ("s", {"advmod"}), "next": ("s", {"advmod"}),
    "finally": ("s", {"advmod"}), "lastly": ("s", None), "later": ("s", {"advmod"}),
    "afterwards": ("s", None), "afterward": ("s", None), "eventually": ("s", {"advmod"}),
    "meanwhile": ("s", None), "when": ("s", {"advmod", "mark"}), "after": ("s", {"mark"}),
    "before": ("s", {"mark"}), "until": ("s", {"mark"}), "once": ("s", {"mark"}),
    "whenever": ("s", {"mark", "advmod"}),
    "if": ("f", {"mark"}), "unless": ("f", {"mark"}),
    "overall": ("z", {"advmod"}),
}
TIME_HINT = re.compile(r"^(?:\d{4}|\d{1,2}|january|february|march|april|may|june|july|august|september|october|november|december|then|last|the|early|late|childhood|birth)$")

def clause_start(t):
    """t 在子句開頭（句首、逗號／分號後，或前面只有 and/but/so）"""
    j = t.i - 1
    while j >= t.sent.start and t.doc[j].lower_ in ("and", "but", "or", "so"):
        j -= 1
    return j < t.sent.start or t.doc[j].text in (",", ";", ":", "—", "–", "-", "(", "“", '"')

def connectors(doc):
    out, used = [], set()
    toks = list(doc)
    for i in range(len(toks)):
        if i in used: continue
        low = [t.lower_ for t in toks[i:i + 4]]
        hit = None
        for phrase, k in MULTI:
            ws = phrase.split()
            if low[:len(ws)] == ws:
                hit = (ws, k); break
        if hit:
            ws, k = hit
            t0 = toks[i]
            if ws == ["in", "fact"] and not clause_start(t0): continue
            if ws == ["as", "well"] and (i + 2 < len(toks) and toks[i + 2].lower_ == "as"): continue
            if ws == ["so", "that"] and t0.dep_ not in ("mark", "advmod", "cc"): pass
            if ws == ["in", "the", "end"] and not clause_start(t0): k = "s"
            if ws == ["not", "only"] and t0.head.pos_ not in ("VERB", "AUX", "NOUN", "PROPN", "ADJ", "ADP", "PRON"): continue
            span = (t0.idx, toks[i + len(ws) - 1].idx + len(toks[i + len(ws) - 1].text), k)
            out.append(span); used.update(range(i, i + len(ws)))
            continue
        t = toks[i]; w = t.lower_
        if w not in SINGLE: continue
        k, deps = SINGLE[w]
        if deps is not None and t.dep_ not in deps: continue
        if w == "so":
            nxt = toks[i + 1] if i + 1 < len(toks) else None
            if t.dep_ == "advmod" and (not clause_start(t) or (nxt is not None and nxt.pos_ in ("ADJ", "ADV", "DET") and nxt.lower_ not in ("far",))): continue
            if nxt is not None and nxt.lower_ in ("many", "much", "far", "-", "called"): continue
        if w == "since": continue
        if w in ("still", "instead", "then", "later", "next", "first", "second", "third", "finally", "eventually", "also", "besides", "though", "overall"):
            if w in ("still", "overall", "besides", "instead", "next", "first", "second", "third") and not clause_start(t): continue
            if w == "though" and t.dep_ == "advmod" and not (i + 1 < len(toks) and toks[i + 1].text in (",", ".", ";")): continue
            if w == "then" and i > 0 and toks[i - 1].lower_ in ("since", "by", "until", "from", "back"): continue
        if w == "when":
            if t.dep_ == "advmod" and t.head.dep_ not in ("advcl",): continue
            if t.head.dep_ == "relcl": continue
        if w in ("but",) and t.head.pos_ not in ("VERB", "AUX") and not clause_start(t):
            k = "t"
        out.append((t.idx, t.idx + len(t.text), k)); used.add(i)
    # since：從句、動詞是完成式或後面是時間 → 時間；否則因果
    for t in toks:
        if t.lower_ != "since" or t.i in used: continue
        nxt = toks[t.i + 1] if t.i + 1 < len(toks) else None
        if t.dep_ == "mark":
            main = t.head.head
            perfect = any(c.lower_ in ("has", "have", "had") and c.dep_ == "aux" for c in main.children) if main is not None else False
            k = "s" if perfect else "c"
        elif t.dep_ == "prep" and nxt is not None and (TIME_HINT.match(nxt.lower_) or nxt.like_num):
            k = "s"
        else:
            continue
        out.append((t.idx, t.idx + len(t.text), k))
    # while：從句連接 → 對比（while + -ing／時間副詞子句 → 時間）
    for t in toks:
        if t.lower_ != "while" or t.dep_ != "mark": continue
        v = t.head
        k = "s" if v.tag_ == "VBG" or any(c.lower_ in ("was", "were") for c in v.children if c.dep_ == "aux") else "t"
        out.append((t.idx, t.idx + len(t.text), k))
    out.sort()
    return out

# ───────── 代名詞 ─────────
PRON = {"it", "its", "they", "them", "their", "theirs", "he", "him", "his", "she", "her", "hers",
        "itself", "themselves", "himself", "herself"}
DEMO = {"this", "these", "those", "that"}
REL = {"which", "who", "whom", "whose", "that", "where", "when"}
NONREF = PRON | DEMO | {"i", "me", "my", "we", "us", "our", "you", "your", "one", "ones"}
REFLEX = {"itself", "themselves", "himself", "herself"}

def span_toks(doc, a, b):
    return [t for t in doc if t.idx >= a and t.idx + len(t.text) <= b]

def trim(doc, toks):
    """去掉頭尾標點、引號、and/but；去掉逗號後的同位語／關係子句，太長就收成名詞片語核心"""
    while toks and (toks[0].is_punct or toks[0].lower_ in ("and", "but", "or")): toks = toks[1:]
    while toks and (toks[-1].is_punct or toks[-1].lower_ in ("and", "but", "or") or toks[-1].dep_ == "case"): toks = toks[:-1]
    if not toks: return toks
    root = min(toks, key=lambda t: (sum(1 for _ in t.ancestors if _ in toks), t.i))
    cut = [t for t in toks if t.text == "," and t.i > root.i]
    if cut and root.pos_ in ("NOUN", "PROPN"):
        toks = [t for t in toks if t.i < cut[0].i]
    if len(toks) > 12 and root.pos_ in ("NOUN", "PROPN"):
        keep = {root.i} | {c.i for c in root.subtree if c.i < root.i}
        toks = [t for t in toks if t.i in keep]
    return toks

def is_pron_mention(toks):
    return all(t.lower_ in NONREF or t.is_punct or t.dep_ == "poss" and t.lower_ in NONREF for t in toks) or \
        (len(toks) >= 1 and toks[0].lower_ in DEMO and toks[0].dep_ == "det" and len(toks) <= 3)

def clause_of(v):
    """事件型先行詞（This 指前面整件事）：取動詞所在子句（不含主詞前的連接詞／從屬子句外的部分）"""
    toks = sorted(v.subtree, key=lambda t: t.i)
    toks = [t for t in toks if t.dep_ not in ("mark", "cc") or t.head != v]
    return toks

def resolve(paras, docs, clusters, base):
    """回傳 [(pi, a, b, [(pi, a, b)…])]，位置是 Python 字元位置"""
    def loc(x):   # 全文位置 → (段, 段內位置)
        for pi in range(len(paras) - 1, -1, -1):
            if x >= base[pi]: return pi, x - base[pi]
    out = {}
    for cl in clusters:
        ms = []
        for a, b in sorted(cl):
            pi, aa = loc(a); bb = b - base[pi]
            if bb > len(paras[pi]): continue
            toks = span_toks(docs[pi], aa, bb)
            if not toks: continue
            ms.append((pi, aa, bb, toks))
        for j, (pi, aa, bb, toks) in enumerate(ms):
            w = [t.lower_ for t in toks]
            single = len(toks) == 1 and w[0] in PRON | {"this", "these", "those"}
            demo_np = len(toks) in (2, 3) and w[0] in ("this", "these", "those") and toks[0].dep_ == "det"
            if not (single or demo_np): continue
            if single and w[0] in ("this", "these", "those") and toks[0].dep_ == "det": continue
            if single and w[0] in REFLEX: continue
            if any(t.lower_ == "it" and t.dep_ in ("expl",) for t in toks): continue
            ants = []
            for (pj, a2, b2, t2) in reversed(ms[:j]):
                if is_pron_mention(t2): continue
                if (pj, a2) >= (pi, aa): continue
                if pi - pj > 1: continue                      # 只往前找到上一段
                head = min(t2, key=lambda t: (sum(1 for _ in t.ancestors if _ in t2), t.i))
                if head.pos_ in ("VERB", "AUX"):
                    if not (single and w[0] in ("this", "that") or demo_np): continue
                    t2 = clause_of(head)
                t2 = trim(docs[pj], t2)
                if not t2: continue
                ants.append((pj, t2[0].idx, t2[-1].idx + len(t2[-1].text)))
            if not ants: continue
            # 顯示用答案：最近一個不含代名詞的（Many of them → 再往前找 people）
            def clean(x):
                return not any(t.lower_ in NONREF for t in span_toks(docs[x[0]], x[1], x[2]))
            best = next((x for x in ants if clean(x)), ants[0])
            ants = [best] + [x for x in ants if x != best]
            out[(pi, aa)] = (pi, aa, bb, ants)
    # 關係代名詞：關係子句修飾的名詞
    for pi, doc in enumerate(docs):
        for t in doc:
            if t.lower_ not in REL: continue
            if t.lower_ == "that" and t.tag_ != "WDT": continue
            if t.lower_ in ("where", "when") and t.tag_ != "WRB": continue
            rc = next((x for x in [t] + list(t.ancestors) if x.dep_ == "relcl"), None)
            if rc is None: continue
            first = min(x.i for x in rc.subtree)
            if t.i - first > 1: continue                     # 關係詞要在子句開頭（前面最多一個介系詞）
            n = rc.head
            if n.pos_ not in ("NOUN", "PROPN", "NUM") or n.lower_ in NONREF: continue
            toks = trim(doc, sorted((x for x in n.subtree if x.i < first), key=lambda x: x.i))
            if not toks: continue
            if (pi, t.idx) in out: continue
            out[(pi, t.idx)] = (pi, t.idx, t.idx + len(t.text), [(pi, toks[0].idx, toks[-1].idx + len(toks[-1].text))])
    return [out[k] for k in sorted(out)]

def analyze(paras):
    nlp, cm = load()
    docs = [nlp(p) for p in paras]
    joined, base, x = "", [], 0
    for p in paras:
        base.append(len(joined)); joined += p + "\n\n"
    pred = cm.predict(texts=[joined])[0]
    clusters = pred.get_clusters(as_strings=False)
    refs = resolve(paras, docs, clusters, base)
    cons = [connectors(d) for d in docs]
    return docs, cons, refs

def to_spec(paras, cons, refs):
    c = [' '.join(f'{u16(p, a)}-{u16(p, b)}:{k}' for a, b, k in cs) for p, cs in zip(paras, cons)]
    r = [[pi, u16(paras[pi], a), u16(paras[pi], b), [[pj, u16(paras[pj], a2), u16(paras[pj], b2)] for pj, a2, b2 in ants]]
         for pi, a, b, ants in refs]
    return c, r

def show(rid):
    for path in sorted(glob.glob(os.path.join(DIR, '*.json'))):
        for r in json.load(open(path, encoding='utf-8')):
            if rid not in (r.get('id'), 'ALL') and not r.get('id', '').startswith(rid): continue
            for k, L in r['levels'].items():
                paras = L['text']
                docs, cons, refs = analyze(paras)
                print(f'=== {r["id"]}/{k}')
                marked = {(pi, a) for pi, a, b, _ in refs}
                miss = [f'¶{pi + 1}:{t.text}' for pi, d in enumerate(docs) for t in d
                        if t.lower_ in PRON | REL - {'that', 'when'} and (pi, t.idx) not in marked]
                print('  沒標：' + ' '.join(miss))
                for pi, cs in enumerate(cons):
                    print(f'  ¶{pi + 1} 連接詞: ' + ', '.join(f'{paras[pi][a:b]}[{kk}]' for a, b, kk in cs))
                for pi, a, b, ants in refs:
                    p = paras[pi]
                    ctx = p[max(0, a - 30):b + 15].replace('\n', ' ')
                    print(f'  ¶{pi + 1} {p[a:b]!r:12} → {paras[ants[0][0]][ants[0][1]:ants[0][2]]!r}'
                          + (f'  (+{len(ants) - 1})' if len(ants) > 1 else '') + f'   …{ctx}…')

def main():
    if '--show' in sys.argv:
        return show(sys.argv[sys.argv.index('--show') + 1])
    redo = '--all' in sys.argv
    n_lv = 0
    for path in sorted(glob.glob(os.path.join(DIR, '*.json'))):
        rs = json.load(open(path, encoding='utf-8')); changed = False
        for r in rs:
            for k, L in (r.get('levels') or {}).items():
                paras = L.get('text') or []
                h = text_hash(paras)
                if not redo and (L.get('cr') or {}).get('h') == h: continue
                _, cons, refs = analyze(paras)
                c, rr = to_spec(paras, cons, refs)
                L['cr'] = {'h': h, 'c': c, 'r': rr}
                changed = True; n_lv += 1
                print(f'  {r.get("id")}/{k}', flush=True)
        if changed:
            with open(path, 'w', encoding='utf-8') as f:   # 跟 build_readings.py 一樣：一行一篇
                f.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rs) + '\n]\n')
    print(f'指涉＆連接詞 cr：更新 {n_lv} 個程度' if n_lv else '指涉＆連接詞 cr：都是最新的')

if __name__ == '__main__':
    main()
