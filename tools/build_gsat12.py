#!/usr/bin/env python3
"""學測 Level 1／2 單字書（大考中心《高中英文參考詞彙表（111學年度起適用）》第一、二級）

- tools/vocab-src/gsat12/levels.json：兩級的詞條 [詞條, 詞性, 字庫裡對應的字或 null]（由詞彙表 PDF 解析）
- 字庫（國中 jh7–9、學測 gsat3–6、檢定書新增字、內建小書）已有的字沿用資料；
  沒有的字寫在 tools/vocab-src/gsat12/*.txt（6 欄：單字 || 詞性 || 中文 || 例句 || 例句中譯 || 搭配詞，搭配詞可寫 -）
- 產生 vocab/data/gsat1.js、gsat2.js，並把兩本書插到 vocab/catalog.js 的 gsat3 前面
用法：python3 tools/build_gsat12.py
"""
import json, os, re, glob, random, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'vocab-src', 'gsat12')
DATA = os.path.join(ROOT, 'vocab', 'data')
BOOKS = {'gsat1': ('學測 Level 1（大考中心）', '大考中心高中英文參考詞彙表 第一級'),
         'gsat2': ('學測 Level 2（大考中心）', '大考中心高中英文參考詞彙表 第二級')}

def load_js(path):
    s = open(path, encoding='utf-8').read()
    return json.loads(s[s.index('BUILTIN_BOOKS.push(') + 19: s.rindex(');')])

def forms(h):
    out = []
    for part in h.split('/'):
        part = part.strip()
        m = re.match(r'^(.*?)\((.*?)\)(.*)$', part)
        if m: out += [m.group(1) + m.group(3), m.group(1) + m.group(2) + m.group(3)]
        elif part: out.append(part)
    return [x.strip().lower().replace('’', "'") for x in out if x.strip()]

def main():
    errs = []
    bank = {}
    for f in ['jh7', 'jh8', 'jh9', 'gsat3', 'gsat4', 'gsat5', 'gsat6', 'gept-int', 'cambridge', 'toeic', 'ielts', 'toefl', 'gre']:
        for w in load_js(os.path.join(DATA, f + '.js'))['words']:
            bank.setdefault(w['w'].lower(), {k: v for k, v in w.items() if k != 'q'})
    # 內建小書（books.js 是 JS 物件字面值，只取用得到的欄位）
    s = open(os.path.join(ROOT, 'vocab', 'books.js'), encoding='utf-8').read()
    for m in re.finditer(r"\{\s*w:\s*'([^']+)'(.*?)\}", s, re.S):
        body = m.group(2); get = lambda k: (re.search(k + r":\s*'((?:[^'\\]|\\.)*)'", body) or [None, ''])[1]
        if get('zh'): bank.setdefault(m.group(1).lower(), {'w': m.group(1), 'pos': get('pos'), 'zh': get('zh'), 'ex': get('ex'), 'exZh': get('exZh'), 'col': []})
    extra = {}
    for f in sorted(glob.glob(os.path.join(SRC, '*.txt'))):
        for n, line in enumerate(open(f, encoding='utf-8'), 1):
            line = line.strip()
            if not line or line.startswith('#'): continue
            c = [x.strip() for x in line.split(' || ')]
            where = f'{os.path.basename(f)}:{n}'
            if len(c) != 6: errs.append(f'{where} 欄位數 {len(c)} ≠ 6'); continue
            w, pos, zh, ex, exzh, col = c
            if not all([w, pos, zh, ex, exzh]): errs.append(f'{where} {w}：有空白欄位')
            key = forms(w)[0] if '/' in w else w.lower()
            stems = [re.sub(r'(e|y)$', '', x.rstrip('.')) if len(x) > 3 else x.rstrip('.') for x in forms(w)]
            if not any(st and st in ex.lower().replace('’', "'") for st in stems):
                errs.append(f'{where} {w}：例句沒有出現該字')
            cols = []
            if col != '-':
                for x in [x.strip() for x in col.split(';') if x.strip()]:
                    if '=' not in x: errs.append(f'{where} {w}：搭配詞「{x}」缺 =中文'); continue
                    en, z = x.split('=', 1); cols.append([en.strip(), z.strip()])
            e = {'w': w, 'pos': pos, 'zh': zh, 'ex': ex, 'exZh': exzh, 'col': cols}
            for k in forms(w): extra[k] = e
    levels = json.load(open(os.path.join(SRC, 'levels.json'), encoding='utf-8'))
    cat_new = []
    for (bid, (title, desc)), lv in zip(BOOKS.items(), ('L1', 'L2')):
        words, seen = [], set()
        for head, pos, have in levels[lv]:
            fs = forms(head)
            e = next((extra[f] for f in fs if f in extra), None) or (bank.get(have) if have else None) or next((bank[f] for f in fs if f in bank), None)
            if not e: errs.append(f'{bid}：{head} 沒有資料'); continue
            if e['w'].lower() in seen: continue
            seen.add(e['w'].lower()); words.append(e)
        random.Random(bid).shuffle(words)
        js = ('/* 自動產生：python3 tools/build_gsat12.py — 請改 tools/vocab-src/gsat12/ */\n'
              'BUILTIN_BOOKS.push(' + json.dumps({'id': bid, 'title': title, 'desc': desc, 'words': words}, ensure_ascii=False, separators=(',', ':')) + ');\n')
        open(os.path.join(DATA, bid + '.js'), 'w', encoding='utf-8').write(js)
        cat_new.append({'id': bid, 'title': title, 'desc': desc, 'count': len(words)})
        print(f'{bid}: {len(words)} 字')
    cpath = os.path.join(ROOT, 'vocab', 'catalog.js')
    cs = open(cpath, encoding='utf-8').read()
    cat = [b for b in json.loads(cs[cs.index('['): cs.rindex(']') + 1]) if b['id'] not in BOOKS]
    i = next(k for k, b in enumerate(cat) if b['id'] == 'gsat3')
    cat = cat[:i] + cat_new + cat[i:]
    open(cpath, 'w', encoding='utf-8').write('const VOCAB_CATALOG = ' + json.dumps(cat, ensure_ascii=False, separators=(',', ':')) + ';\n')
    for e in errs: print('  ✗', e)
    sys.exit(1 if errs else 0)

if __name__ == '__main__':
    main()
