#!/usr/bin/env python3
"""
閱讀文章（READINGS）的來源檔與建置。

★ 新增／修改閱讀文章：編輯 readings/<YYYY-MM>.json（依 day 或 date 的月份放），
  每篇格式跟以前 index.html 的 READINGS 一模一樣（id / cat / topic / zh / src / date / day / week / tag / icon /
  levels.{a,b,c}{title,cefr,text[],gloss[],q[]} / discuss[] / proper[]…），然後執行：
      python3 tools/build_readings.py
  它會檢查資料，並把「不含內文的目錄」（每篇約 150 字元）寫回 index.html 的 READINGS（/*READINGS_START*/…/*READINGS_END*/），
  內文（levels / discuss / proper / bg）留在 readings/*.json，學生打開文章時才下載（index.html 不再每天變大）。
  接著照常：python3 tools/sync_assets.py、改 sw.js 的 CACHE、node tools/gen_audio.mjs（要生音檔時）。

用法：
  python3 tools/build_readings.py            建置（寫 index.html）
  python3 tools/build_readings.py --check    只檢查（測試用；index.html 與 readings/*.json 不一致就回傳 1）
  python3 tools/build_readings.py --extract  一次性：把 index.html 裡完整的 READINGS 拆成 readings/*.json
"""
import glob, hashlib, json, os, random, re, subprocess, sys
QT_OK = ['主旨', '細節', '指涉', '順序', '字義', '推論', '語氣', '篇章', '素養']

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(REPO, 'readings')
HTML = os.path.join(REPO, 'index.html')
BODY_KEYS = ('levels', 'discuss', 'proper', 'bg')          # 只在打開文章時才需要的內容
MARK = re.compile(r'/\*READINGS_START\*/[\s\S]*?/\*READINGS_END\*/')
month = lambda r: str(r.get('day') or r.get('date') or '')[:7]

def extract():
    js = r'''
const fs=require("fs"); const s=fs.readFileSync(process.argv[1],"utf8");
const a=s.indexOf("const READINGS = ["); if(a<0){console.error("no READINGS literal");process.exit(1);}
let i=s.indexOf("[",a),d=0,str=null,esc=false;
for(;i<s.length;i++){const c=s[i]; if(str){ if(esc)esc=false; else if(c=="\\")esc=true; else if(c==str)str=null; continue;}
  if(c=='"'||c=="'"||c=="`"){str=c;continue;} if(c=="[")d++; else if(c=="]"){d--; if(d==0)break;}}
const lit=s.slice(s.indexOf("[",a),i+1);
const data=eval(lit);
// 用 node 直接換掉（JS 與 Python 的字串位置算法不同，emoji 會錯位，所以不能把位置交給 Python）
let end=i+1; if(s[end]===";") end++;
fs.writeFileSync(process.argv[1], s.slice(0,a)+"/*READINGS_START*//*READINGS_END*/"+s.slice(end));
process.stdout.write(JSON.stringify({data}));'''
    out = json.loads(subprocess.run(['node', '-e', js, HTML], capture_output=True, text=True, check=True).stdout)
    os.makedirs(DIR, exist_ok=True)
    by = {}
    for r in out['data']:
        m = month(r); assert re.fullmatch(r'\d{4}-\d{2}', m), ('no day/date', r.get('id'))
        by.setdefault(m, []).append(r)
    for m, rs in by.items():
        write_month(m, rs)
    print(f'拆出 {len(out["data"])} 篇到 readings/：', ', '.join(f'{m}({len(v)})' for m, v in sorted(by.items())))

def write_month(m, rs):
    rs = sorted(rs, key=lambda r: (str(r.get('day') or r.get('date') or ''), r['id']))
    with open(os.path.join(DIR, m + '.json'), 'w', encoding='utf-8') as f:
        f.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rs) + '\n]\n')

def balance(r):
    """把每個程度的正確答案位置平均分散到 A–D（依 id+程度 固定洗牌，重跑結果不變）。
    只移動選項順序，不改內容；回傳這篇有幾題被移動。"""
    moved = 0
    for lv in ('a', 'b', 'c'):
        qs = ((r.get('levels') or {}).get(lv) or {}).get('q') or []
        rng = random.Random(int(hashlib.md5((r.get('id', '') + lv).encode()).hexdigest(), 16))
        seq = []
        while len(seq) < len(qs):
            blk = [0, 1, 2, 3]; rng.shuffle(blk); seq += blk
        for i, q in enumerate(qs):
            opts, a = q.get('opts') or [], q.get('a')
            if not (isinstance(a, int) and 0 <= a < len(opts)): continue
            t = seq[i] % len(opts)
            if t == a: continue
            rest = [o for x, o in enumerate(opts) if x != a]
            rest.insert(t, opts[a]); q['opts'] = rest; q['a'] = t; moved += 1
    return moved

def balance_files(write):
    """write=True：改寫 readings/*.json；False：只回報有幾題沒平均分散。"""
    total = 0
    for p in sorted(glob.glob(os.path.join(DIR, '*.json'))):
        try: rs = json.load(open(p, encoding='utf-8'))
        except Exception: continue
        n = sum(balance(r) for r in rs if isinstance(r, dict))
        if n and write:
            with open(p, 'w', encoding='utf-8') as f:   # 保留原本順序與一行一篇的格式
                f.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rs) + '\n]\n')
        total += n
    return total

def load():
    errs, all_rs, files = [], [], {}
    for p in sorted(glob.glob(os.path.join(DIR, '*.json'))):
        m = os.path.basename(p)[:-5]
        raw = open(p, 'rb').read()
        try: rs = json.loads(raw)
        except Exception as e: errs.append(f'{m}.json 不是合法 JSON：{e}'); continue
        if not isinstance(rs, list): errs.append(f'{m}.json 要是陣列'); continue
        files[m] = f'readings/{m}.json?v={hashlib.sha1(raw).hexdigest()[:8]}'
        for r in rs:
            rid = r.get('id', '?')
            if month(r) != m: errs.append(f'{rid}：day/date 是 {month(r) or "（空）"}，卻放在 {m}.json')
            for k in ('id', 'topic', 'zh', 'levels'):
                if not r.get(k): errs.append(f'{rid}：缺少 {k}')
            for bi, x in enumerate(r.get('bg') or []):   # 背景知識卡：[標題, 說明]，2–3 張，三個難度共用
                if not (isinstance(x, list) and len(x) == 2 and all(isinstance(y, str) and y.strip() for y in x)):
                    errs.append(f'{rid}：背景知識卡 bg 第 {bi+1} 張要是 [標題, 說明]')
            if 'bg' in r and not 2 <= len(r['bg']) <= 3: errs.append(f'{rid}：背景知識卡 bg 要 2–3 張（現在 {len(r["bg"])} 張）')
            for lv in ('a', 'b', 'c'):
                L = (r.get('levels') or {}).get(lv)
                if not L: errs.append(f'{rid}：缺少 levels.{lv}'); continue
                if not L.get('text'): errs.append(f'{rid}/{lv}：缺少 text')
                for qi, q in enumerate(L.get('q') or []):   # 題型要用固定的標籤，「📊 題型分析」才統計得到
                    if str(q.get('t', '')).split(' ')[0] not in QT_OK:
                        errs.append(f'{rid}/{lv}：第 {qi+1} 題的題型 t「{q.get("t")}」不在 {"、".join(QT_OK)} 裡（見 readings/README.md）')
                if 'ph' in L:
                    lo, hi = {'a': (3, 4), 'b': (4, 6), 'c': (5, 8)}[lv]
                    if not lo <= len(L['ph']) <= hi:
                        errs.append(f'{rid}/{lv}：片語 ph 有 {len(L["ph"])} 個，這個程度要 {lo}–{hi} 個')
                    body = ' '.join(L.get('text') or [])
                    for x in L['ph']:
                        miss = [f for f in ('p', 'k', 'zh', 'ex', 'exzh') if not x.get(f)]
                        if miss: errs.append(f'{rid}/{lv}：片語「{x.get("p")}」缺少 {", ".join(miss)}')
                        form = x.get('m') or x.get('p') or ''
                        if form and not re.search(r'\b' + r'\s+'.join(map(re.escape, form.split())) + r'\b', body, re.I):
                            errs.append(f'{rid}/{lv}：片語「{form}」在文章裡找不到（寫法不同時請填 m）')
                if 'st' in L:   # 文章結構：主旨句 m／各段主題句 t／結論句 c 都要是原文片段，mz＝中文主旨
                    st, paras = L['st'], L.get('text') or []
                    if not st.get('mz'): errs.append(f'{rid}/{lv}：文章結構 st 缺少 mz（中文主旨）')
                    for k, xs in (('m', [st.get('m')]), ('t', st.get('t') or []), ('c', [st.get('c')])):
                        for x in xs:
                            if x and not any(x in p for p in paras):
                                errs.append(f'{rid}/{lv}：文章結構 st.{k}「{x[:40]}」在文章裡找不到（要逐字照抄原文）')
                if 'sx' in L:   # 句子結構（主詞／動詞）：uv run tools/gen_sv.py 產生，內文改過就要重跑
                    sx, paras = L['sx'], L.get('text') or []
                    if sx.get('h') != hashlib.sha1('\n'.join(paras).encode('utf-8')).hexdigest()[:8] or len(sx.get('p') or []) != len(paras):
                        errs.append(f'{rid}/{lv}：內文改過，句子結構 sx 過期，請執行 uv run tools/gen_sv.py')
                if 'cr' in L:   # 指涉＆連接詞：uv run tools/gen_cr.py 產生，內文改過就要重跑
                    cr, paras = L['cr'], L.get('text') or []
                    if cr.get('h') != hashlib.sha1('\n'.join(paras).encode('utf-8')).hexdigest()[:8] or len(cr.get('c') or []) != len(paras):
                        errs.append(f'{rid}/{lv}：內文改過，指涉＆連接詞 cr 過期，請執行 uv run tools/gen_cr.py')
                    else:
                        u16 = [p.encode('utf-16-le') for p in paras]
                        def okspan(x):
                            return isinstance(x, list) and len(x) >= 3 and 0 <= x[0] < len(paras) and 0 <= x[1] < x[2] <= len(u16[x[0]]) // 2
                        bad = [x for x in (cr.get('r') or []) if not (okspan(x) and x[3] and all(okspan(y) for y in x[3]))]
                        if bad: errs.append(f'{rid}/{lv}：指涉 cr.r 位置超出段落 {bad[:2]}，請執行 uv run tools/gen_cr.py --all')
                for li, x in enumerate(L.get('ls') or []):   # 長難句拆解：p＝[片段, 層級]，0＝主幹、1…＝第幾步加回的修飾語
                    tag = f'{rid}/{lv} 長難句 {li+1}'
                    if not any(x.get('en', '') in p for p in (L.get('text') or [])): errs.append(f'{tag}：en 在文章裡找不到（要逐字照抄原文一整句）')
                    ps, st = x.get('p') or [], x.get('s') or []
                    if ''.join(str(q[0]) for q in ps) != x.get('en'): errs.append(f'{tag}：p 的片段接起來要等於 en')
                    if {q[1] for q in ps} != set(range(len(st) + 1)): errs.append(f'{tag}：p 的層級要剛好是 0…{len(st)}（s 有 {len(st)} 步）')
                    if any(not y.get('k') for y in st) or not x.get('zh'): errs.append(f'{tag}：每一步要有 k（類型），也要有 zh（整句翻譯）')
                if 'pg' in L:   # 讀前預測：3 句 [英文敘述, 中文, true/false, 讀後說明]，要依「這個難度」的內文判斷對錯
                    pg = L['pg']
                    if len(pg) != 3: errs.append(f'{rid}/{lv}：讀前預測 pg 要 3 句（現在 {len(pg)} 句）')
                    for pi, x in enumerate(pg):
                        if not (isinstance(x, list) and len(x) == 4 and isinstance(x[2], bool) and all(isinstance(x[k], str) and x[k].strip() for k in (0, 1, 3))):
                            errs.append(f'{rid}/{lv}：讀前預測 pg 第 {pi+1} 句要是 [英文, 中文, true/false, 說明]')
                    if pg and all(isinstance(x, list) and len(x) == 4 and x[2] is pg[0][2] for x in pg):
                        errs.append(f'{rid}/{lv}：讀前預測 pg 三句不能全對或全錯')
                if 'tz' in L and len(L['tz']) != len(L.get('text') or []):
                    errs.append(f'{rid}/{lv}：tz（全文翻譯）有 {len(L["tz"])} 段，text 有 {len(L.get("text") or [])} 段，要一段對一段')
                for qi, q in enumerate(L.get('q') or []):
                    for x in q.get('ev') or []:   # 證據句：要逐字照抄原文（tools/gen_ev.py 可自動補）
                        if not any(x in p for p in (L.get('text') or [])):
                            errs.append(f'{rid}/{lv} 第 {qi+1} 題證據句 ev「{x[:40]}」在文章裡找不到（要逐字照抄原文）')
                    opts = q.get('opts') or []
                    if not (isinstance(q.get('a'), int) and 0 <= q['a'] < len(opts)):
                        errs.append(f'{rid}/{lv} 第 {qi+1} 題答案索引不對'); continue
                    if len({o.strip().lower() for o in opts}) != len(opts):
                        errs.append(f'{rid}/{lv} 第 {qi+1} 題有重複的選項')
                    # 正確答案總是最長的話，學生「挑最長的」就能猜對：至少要有一個誘答跟它差不多長
                    others = [len(o) for j, o in enumerate(opts) if j != q['a']]
                    if others and len(opts[q['a']]) > max(others) + 3:
                        errs.append(f'{rid}/{lv} 第 {qi+1} 題正確答案明顯比其他選項長（{len(opts[q["a"]])} 字 vs {max(others)} 字），請把一個誘答寫長一點')
            all_rs.append(r)
    ids = [r.get('id') for r in all_rs]
    for d in sorted({i for i in ids if ids.count(i) > 1}): errs.append(f'重複的 id：{d}')
    return all_rs, files, errs

def block(all_rs, files):
    meta = [{k: v for k, v in r.items() if k not in BODY_KEYS} for r in
            sorted(all_rs, key=lambda r: (str(r.get('day') or r.get('date') or ''), r['id']), reverse=True)]
    lines = ',\n'.join(json.dumps(x, ensure_ascii=False) for x in meta)
    return ('/*READINGS_START*/\n/* ⚠️ 自動產生：請改 readings/<YYYY-MM>.json，再執行 python3 tools/build_readings.py（內文在 json，打開文章才下載） */\n'
            f'const READINGS = [\n{lines}\n];\nconst READINGS_FILES = {json.dumps(files, ensure_ascii=False)};\n/*READINGS_END*/')

def main():
    if '--extract' in sys.argv: extract()
    if '--check' in sys.argv:
        n = balance_files(write=False)
        if n: print(f'✗ 有 {n} 題的正確答案位置沒有平均分散，請執行 python3 tools/build_readings.py'); sys.exit(1)
    else:
        n = balance_files(write=True)
        if n: print(f'答案位置已平均分散：調整 {n} 題')
    all_rs, files, errs = load()
    for e in errs: print('✗', e)
    if errs: sys.exit(1)
    s = open(HTML, encoding='utf-8').read()
    if not MARK.search(s): print('✗ index.html 找不到 /*READINGS_START*/ 標記'); sys.exit(1)
    new = MARK.sub(lambda m: block(all_rs, files), s, count=1)
    if '--check' in sys.argv:
        if new != s: print('✗ index.html 的 READINGS 目錄過期，請執行 python3 tools/build_readings.py'); sys.exit(1)
        print(f'readings ok：{len(all_rs)} 篇，{len(files)} 個月份檔'); return
    if new != s: open(HTML, 'w', encoding='utf-8').write(new)
    no_st = [r['id'] for r in all_rs if any('st' not in (r.get('levels') or {}).get(lv, {}) for lv in 'abc')]
    no_sx = [r['id'] for r in all_rs if any('sx' not in (r.get('levels') or {}).get(lv, {}) for lv in 'abc')]
    if no_sx: print(f'⚠️ 這 {len(no_sx)} 篇還沒有句子結構 sx（請執行 uv run tools/gen_sv.py，否則不會出現「句子結構」按鈕）：', ', '.join(no_sx))
    no_cr = [r['id'] for r in all_rs if any('cr' not in (r.get('levels') or {}).get(lv, {}) for lv in 'abc')]
    if no_cr: print(f'⚠️ 這 {len(no_cr)} 篇還沒有指涉＆連接詞 cr（請執行 uv run tools/gen_cr.py，否則不會出現「指涉・連接詞」按鈕）：', ', '.join(no_cr))
    no_pre = [r['id'] for r in all_rs if not r.get('bg') or any('pg' not in (r.get('levels') or {}).get(lv, {}) for lv in 'abc')]
    if no_pre: print(f'⚠️ 這 {len(no_pre)} 篇還沒有讀前暖身（背景知識卡 bg／三個難度的讀前預測 pg，見 readings/README.md）：', ', '.join(no_pre))
    if no_st: print(f'⚠️ 這 {len(no_st)} 篇還沒有文章結構 st（不影響上線，但不會出現「文章結構」按鈕）：', ', '.join(no_st))
    print(f'已建置 READINGS：{len(all_rs)} 篇（{", ".join(sorted(files))}）')

if __name__ == '__main__':
    main()
