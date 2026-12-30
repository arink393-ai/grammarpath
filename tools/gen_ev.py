#!/usr/bin/env python3
"""
📍 閱讀測驗「證據句」：levels.<a|b|c>.q[i].ev = [原文句子, …]

文章頁對完答案後，每題有「📍 看證據句」：把支持正確答案的句子在文章中標綠；
作答時學生也可以先「標出我的根據」，對答案時比對有沒有找對。

★ 新文章請直接在每題寫 ev（最好）：1–2 句、逐字照抄原文的一整句（跟 st 一樣，建置會檢查）。
  主旨題放主旨句（或各段主題句）；字義題放該字所在的句子；指涉題放代名詞那句＋它指的那句；
  推論／素養題放推論所根據的句子。真的要綜合全文才答得出來就填 []。
這個工具是補漏用：只替「沒有 ev」的題目自動找證據（依 why 引用的段落與英文、正確選項的關鍵字比對），
自動找的結果請抽看一下。

用法：python3 tools/gen_ev.py        只補沒有 ev 的題目
      python3 tools/gen_ev.py --all  全部重找（會蓋掉手寫的，小心）
句子切法跟網站一樣（Node 的 Intl.Segmenter），需要 node。
"""
import glob, json, math, os, re, subprocess, sys, collections
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(REPO, 'readings')
SEG_JS = r'''const seg=new Intl.Segmenter("en",{granularity:"sentence"});let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const x=JSON.parse(s);process.stdout.write(JSON.stringify(x.map(p=>Array.from(seg.segment(p),t=>t.segment.trim()).filter(Boolean))));});'''
def split_paras(paras):
    return json.loads(subprocess.run(['node', '-e', SEG_JS], input=json.dumps(paras), capture_output=True, text=True, check=True).stdout)
SENTS = {}
STOP=set("a an the of to in on at for and or but is are was were be been being it its this that these those he she they them his her their we our you your i my me with by from as about into than then so not no do does did has have had can could will would should may might must which who whom what when where why how all any some more most such only also just very there here one two up out over after before because while if both each other many much".split())
CN={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10}
def stem(w):
    w=w.lower().strip("'’")
    for suf in ("ies","ing","ed","es","s","ly"):
        if len(w)>4 and w.endswith(suf): return w[:-len(suf)]
    return w
def words(t): return [stem(w) for w in re.findall(r"[A-Za-z][A-Za-z'’-]*",t) if w.lower() not in STOP and len(w)>2]
def num(x): return int(x) if x.isdigit() else CN.get(x)
def paras_of(txt, n):
    ps=set()
    for a,b in re.findall(r'第\s*([0-9一二三四五六七八九十]+)\s*(?:[–\-~、至到和與及]\s*([0-9一二三四五六七八九十]+))?\s*段',txt):
        a=num(a); b=num(b) if b else None
        if a: ps.update(range(a, (b or a)+1))
    for a in re.findall(r'[Pp]aragraph\s+(\d+)',txt): ps.add(int(a))
    for a in re.findall(r'第([一二三四五六七八九十])、([一二三四五六七八九十])段',txt): ps.update(num(x) for x in a)
    if re.search(r'最後一段|末段|last paragraph|final paragraph',txt): ps.add(n)
    if re.search(r'首段|第一段|first paragraph|opening paragraph',txt): ps.add(1)
    return {p-1 for p in ps if p and 1<=p<=n}
def frags(why):
    out=[]
    for run in re.findall(r"[A-Za-z][A-Za-z0-9 ,'’\-;:]*[A-Za-z0-9]",why):
        for f in re.split(r'…|\.\.\.',run):
            f=f.strip(" ,;:")
            if len(f.split())>=3: out.append(f)
    return out
def norm(t): return re.sub(r"[^a-z0-9]+"," ",t.lower()).strip()

def evidence(rid,k,L,q):
    sents=SENTS[rid+'|'+k]; n=len(sents)
    flat=[(pi,s) for pi,ss in enumerate(sents) for s in ss]
    t=q['t'].split()[0]; corr=q['opts'][q['a']]; why=q.get('why','')
    cited=paras_of(q['q'],n)|paras_of(why,n)
    st=L.get('st') or {}
    df=collections.Counter(w for _,s in flat for w in set(words(s)))
    idf=lambda w: math.log((len(flat)+1)/(df[w]+0.5))
    def score(s, target):
        tw=set(words(target)); sw=set(words(s))
        return sum(idf(w) for w in tw&sw)
    def best(target, pool=None, k=1):
        pool=pool or flat
        sc=sorted(((score(s,target),pi,s) for pi,s in pool), reverse=True)
        return sc[:k]
    pool=[x for x in flat if x[0] in cited] or flat
    # strong: quoted fragments from why
    hits=[]
    for f in frags(why):
        nf=norm(f)
        for pi,s in flat:
            if nf and nf in norm(s) and s not in hits: hits.append(s)
    conf='low'
    if t=='主旨':
        ev=[st['m']] if st.get('m') else [x for x in (st.get('t') or [])][:3]
        return ev,'main'
    if t=='字義':
        m=re.search(r'[“"‘\']([A-Za-z][A-Za-z \-’\']*?)[”"’\']',q['q'])
        if m:
            w=m.group(1).lower(); pat=re.compile(r'\b'+re.escape(w[:max(4,len(w)-2)] if ' ' not in w else w), re.I)
            c=[s for pi,s in pool if pat.search(s)] or [s for pi,s in flat if pat.search(s)]
            if c: return c[:1],'high'
    if t=='指涉':
        m=re.search(r'[“"‘\']([A-Za-z][A-Za-z ]*?)[”"’\']',q['q'])
        if m:
            pat=re.compile(r'\b'+re.escape(m.group(1))+r'\b')
            c=[(pi,s) for pi,s in pool if pat.search(s)]
            if c:
                pi,s=c[0]; i=flat.index((pi,s))
                ante=best(corr, flat[max(0,i-3):i+1])
                ev=[x[2] for x in ante if x[0]>0 and x[2]!=s]+[s]
                return ev,'high'
    if t=='篇章' and re.search(r'purpose of paragraph|paragraph \d+ (mainly|mostly)',q['q'],re.I) and len(cited)==1:
        p=next(iter(cited)); ts=[x for x in (st.get('t') or []) if any(x in s or s in x for s in sents[p])]
        return (ts[:1] or sents[p][:1]),'high'
    if t=='順序':
        evs=[ (m.strip()) for m in re.findall(r'\([a-e]\)\s*([^()]+)',q['q'])]
        ev=[]
        for e in evs:
            b=best(e)
            if b and b[0][0]>0 and b[0][2] not in ev: ev.append(b[0][2])
        ev.sort(key=lambda s:[x[1] for x in flat].index(s))
        return ev,'med'
    for m in re.findall(r'[“"]([^”"]+)[”"]|‘([^’]+)’',q['q']):
        f=(m[0] or m[1]).strip(" ,.;:!?")
        if len(f.split())>=2:
            nf=norm(f)
            for pi,s in flat:
                if nf in norm(s) and s not in hits: hits.insert(0,s)
    if hits: return hits[:2],'high'
    target=corr+' '+re.sub(r'[\u4e00-\u9fff]','',why)+' '+q['q']
    b=best(target,pool,2)
    if not b or b[0][0]<=0:
        if len(cited)==1:
            p=next(iter(cited)); ts=[x for x in (st.get('t') or []) if any(x in s or s in x for s in sents[p])]
            return (ts[:1] or sents[p][:1]),'low'
        return [],'none'
    ev=[b[0][2]]
    if len(b)>1 and b[1][0]>=0.9*b[0][0]: ev.append(b[1][2])
    gap=b[0][0]-(b[1][0] if len(b)>1 else 0)
    return ev, ('med' if cited else 'low')


def main():
    redo = '--all' in sys.argv; n = 0; c = collections.Counter()
    for path in sorted(glob.glob(os.path.join(DIR, '*.json'))):
        rs = json.load(open(path, encoding='utf-8')); changed = False
        for r in rs:
            for k, L in (r.get('levels') or {}).items():
                todo = [q for q in L.get('q') or [] if redo or 'ev' not in q]
                if not todo: continue
                SENTS[r['id'] + '|' + k] = split_paras(L.get('text') or [])
                for q in todo:
                    ev, conf = evidence(r['id'], k, L, q)
                    q['ev'] = ev; c[conf] += 1; n += 1; changed = True
        if changed:
            with open(path, 'w', encoding='utf-8') as f:
                f.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rs) + '\n]\n')
    print(f'證據句 ev：補了 {n} 題' + (f'（{dict(c)}）' if n else '') if n else '證據句 ev：每題都有了')

if __name__ == '__main__':
    main()
