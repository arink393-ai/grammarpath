#!/usr/bin/env python3
"""
合併單字補充資料 → vocab/info/<字首>.js（暖陽單字 BusStop 7000 顯示音標時才載入）

來源：
  tools/vocab-src/wordinfo-auto.json   英式／美式音標、派生詞（gen_wordinfo_auto.py 產生）
  tools/vocab-src/wordinfo/*.txt       人工撰寫：每行「單字 || 詞根拆解 || 同義詞」
      詞根拆解：沒有可拆的寫 -
      同義詞：以「;」分隔；字庫裡有的字只寫英文（中文自動帶入），其他寫成 英文=中文；沒有寫 -
      例：accommodate || ac-（=ad 往）+ com-（加強）+ mod（尺寸、方式）+ -ate（動詞）→ 調整成合適的大小 → 容納、使適應 || hold; house=提供住處; adapt
  tools/vocab-src/defs/*.txt           人工撰寫的學習者版英文解釋：每行「單字 || 英文解釋」
      本站自行編寫（不可抄劍橋等字典的原文）；用簡單字彙、配合字庫的中文意思；
      解釋裡不可出現單字本身；單字卡另有「劍橋字典 ↗」連結可查完整解釋
      例：tablet || a small, flat computer that you use by touching the screen

用法：python3 tools/build_wordinfo.py      （會檢查格式並印出覆蓋率）
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(ROOT)
OUT = os.path.join(REPO, 'vocab', 'info')
PLACEHOLDER = re.compile(r'TODO|待補|請見|同上')
DEF_OK = re.compile(r"^[A-Za-z0-9 ,;:'’()/.\-!?]+$")

def bank():
    d = {}
    for f in sorted(glob.glob(os.path.join(REPO, 'vocab', 'data', '*.js'))) + [os.path.join(REPO, 'vocab', 'books.js')]:
        s = open(f, encoding='utf-8').read()
        # 物件以 "w" 開頭，pos／zh 不限順序（龍騰資料檔為 w,zh,pos）
        for m in re.finditer(r'\{"w":"((?:[^"\\]|\\.)*)"([^{}]*)\}', s):
            w = json.loads('"%s"' % m.group(1)); body = m.group(2)
            pm = re.search(r'"pos":"((?:[^"\\]|\\.)*)"', body)
            zm = re.search(r'"zh":"((?:[^"\\]|\\.)*)"', body)
            pos = json.loads('"%s"' % pm.group(1)) if pm else ''
            zh = json.loads('"%s"' % zm.group(1)) if zm else ''
            d.setdefault(w.lower(), (w, pos, zh))
        for m in re.finditer(r"\bw:\s*'([^']+)'[^}]*?pos:\s*'([^']*)'[^}]*?zh:\s*'([^']*)'", s):
            d.setdefault(m.group(1).lower(), m.groups())
    return d

def main():
    B = bank()
    auto = json.load(open(os.path.join(ROOT, 'vocab-src', 'wordinfo-auto.json'), encoding='utf-8'))
    info = {k.lower(): dict(v) for k, v in auto.items()}
    # 自動音標缺漏或有誤的字，人工補在 wordinfo-ipa.json（覆蓋自動結果）
    for k, v in json.load(open(os.path.join(ROOT, 'vocab-src', 'wordinfo-ipa.json'), encoding='utf-8')).items():
        info.setdefault(k.lower(), {}).update(v)
    errs, n_rt, n_syn, seen = [], 0, 0, {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'vocab-src', 'wordinfo', '*.txt'))):
        for i, line in enumerate(open(f, encoding='utf-8'), 1):
            line = line.strip()
            if not line or line.startswith('#'): continue
            where = f'{os.path.basename(f)}:{i}'
            c = [x.strip() for x in line.split(' || ')]
            if len(c) != 3: errs.append(f'{where} 欄位數 {len(c)}（要 3 欄）'); continue
            w, rt, syn = c
            k = w.lower()
            if k not in B: errs.append(f'{where} {w}：字庫沒有這個字'); continue
            if k in seen: errs.append(f'{where} {w}：重複（{seen[k]}）'); continue
            seen[k] = where
            if PLACEHOLDER.search(rt + syn): errs.append(f'{where} {w}：有未完成的註記'); continue
            e = info.setdefault(k, {})
            if rt != '-':
                if len(rt) < 4: errs.append(f'{where} {w}：詞根太短'); continue
                e['rt'] = rt; n_rt += 1
            if syn != '-':
                out = []
                for s in [x.strip() for x in syn.split(';') if x.strip()]:
                    if '=' in s: en, zh = [x.strip() for x in s.split('=', 1)]
                    else:
                        en = s
                        if en.lower() not in B: errs.append(f'{where} {w}：同義詞 {en} 不在字庫，請寫成 {en}=中文'); continue
                        zh = B[en.lower()][2]
                    if en.lower() == k: errs.append(f'{where} {w}：同義詞不可是自己'); continue
                    out.append([en, zh])
                if out:
                    e['syn'] = out[:5]; n_syn += 1
                    syns = {x[0].lower() for x in out}
                    if e.get('der'):                                    # 已列為同義詞就不重複列在派生詞
                        e['der'] = [d for d in e['der'] if d[0].lower() not in syns]
                        if not e['der']: del e['der']
    n_def, dseen = 0, {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'vocab-src', 'defs', '*.txt'))):
        for i, line in enumerate(open(f, encoding='utf-8'), 1):
            line = line.strip()
            if not line or line.startswith('#'): continue
            where = f'defs/{os.path.basename(f)}:{i}'
            c = [x.strip() for x in line.split(' || ')]
            if len(c) != 2: errs.append(f'{where} 欄位數 {len(c)}（要 2 欄：單字 || 英文解釋）'); continue
            w, df = c
            k = w.lower()
            if k not in B: errs.append(f'{where} {w}：字庫沒有這個字'); continue
            if k in dseen: errs.append(f'{where} {w}：重複（{dseen[k]}）'); continue
            dseen[k] = where
            if PLACEHOLDER.search(df) or not DEF_OK.match(df): errs.append(f'{where} {w}：英文解釋只能用英文字母與標點'); continue
            if not 8 <= len(df) <= 160: errs.append(f'{where} {w}：英文解釋長度 {len(df)}（要 8–160 字元）'); continue
            head = re.sub(r'\(.*?\)|/.*', '', w).strip().lower()
            if len(head) >= 3 and re.search(r'(?<![a-z])' + re.escape(head) + r'(?![a-z])', df.lower()):
                errs.append(f'{where} {w}：英文解釋裡不可出現單字本身'); continue
            info.setdefault(k, {})['def'] = df; n_def += 1
    # 進階卡片內容（本站編寫）：衍生字 der、近似字 near、文法 gram、延伸用法 ext、片語 phr
    # 來源 tools/vocab-src/rich/*.json：{ "單字": {"der":[[en,pos,zh]], "near":[[en,zh,說明]], "gram":"…", "ext":"…", "phr":[[en,zh]]} }
    n_rich, rseen = 0, {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'vocab-src', 'rich', '*.json'))):
        base = os.path.basename(f)
        try:
            rj = json.load(open(f, encoding='utf-8'))
        except Exception as ex:
            errs.append(f'rich/{base}：JSON 解析失敗 {ex}'); continue
        for w, fields in rj.items():
            k = w.lower()
            where = f'rich/{base} {w}'
            if k not in B: errs.append(f'{where}：字庫沒有這個字'); continue
            if k in rseen: errs.append(f'{where}：重複（{rseen[k]}）'); continue
            rseen[k] = where
            if not isinstance(fields, dict): errs.append(f'{where}：格式要是物件'); continue
            e = info.setdefault(k, {})
            ok = True
            for fld in ('der', 'near', 'phr'):
                v = fields.get(fld)
                if v is None: continue
                if not (isinstance(v, list) and all(isinstance(r, list) and r for r in v)):
                    errs.append(f'{where}：{fld} 要是陣列的陣列'); ok = False; continue
            for fld in ('gram', 'ext'):
                v = fields.get(fld)
                if v is None: continue
                if not isinstance(v, str) or not v.strip():
                    errs.append(f'{where}：{fld} 要是非空字串'); ok = False
            if not ok: continue
            if PLACEHOLDER.search(json.dumps(fields, ensure_ascii=False)):
                errs.append(f'{where}：有未完成的註記'); continue
            for fld in ('der', 'near', 'gram', 'ext', 'phr'):
                if fields.get(fld): e[fld] = fields[fld]
            n_rich += 1

    os.makedirs(OUT, exist_ok=True)
    shards = {}
    for k, v in info.items():
        if not v: continue
        c = k[0] if 'a' <= k[0] <= 'z' else '_'
        shards.setdefault(c, {})[k] = v
    for old in glob.glob(os.path.join(OUT, '*.js')): os.remove(old)
    for c, d in sorted(shards.items()):
        js = '/* 自動產生：python3 tools/build_wordinfo.py — 音標、派生詞來自 ECDICT／ipa-dict／WordNet；詞根、同義詞與英文解釋為本站編寫 */\n'
        js += 'VOCAB_INFO_ADD(%s,%s);\n' % (json.dumps(c), json.dumps(d, ensure_ascii=False, separators=(',', ':'), sort_keys=True))
        open(os.path.join(OUT, c + '.js'), 'w', encoding='utf-8').write(js)
    tot = len(B)
    print(f'字庫 {tot} 字｜音標 {sum(1 for k in B if info.get(k,{}).get("uk"))}｜派生 {sum(1 for k in B if info.get(k,{}).get("der"))}｜詞根 {n_rt}｜同義 {n_syn}｜英文解釋 {n_def}｜進階卡 {n_rich}｜已寫 {len(seen)}｜錯誤 {len(errs)}')
    for e in errs[:40]: print('  ✗', e)
    missing = [B[k][0] for k in B if k not in seen]
    if '--todo' in sys.argv: print('未寫：', ' '.join(missing[:int(sys.argv[sys.argv.index('--todo')+1])]))
    sys.exit(1 if errs else 0)

if __name__ == '__main__':
    main()
