#!/usr/bin/env python3
"""檢定考試單字書（多益／托福／雅思／GRE／劍橋／全民英檢）＋程度測驗題庫

- tools/vocab-src/exam/<book>.txt：一行一個字（可用 # 註解）
- 字的資料：國中／學測字庫（vocab/data/jh*.js、gsat*.js）已有的字直接沿用；
  沒有的字寫在 tools/vocab-src/exam/extra/*.txt，6 欄：
    單字 || 詞性 || 中文 || 例句 || 例句中譯 || 搭配詞(en=中; en=中)
- 產生 vocab/data/<book>.js、更新 vocab/catalog.js（檢定書加上 group），
  並產生 vocab/data/placement.js（程度測驗：每個級別抽固定的候選字）
用法：python3 tools/build_exam_books.py
"""
import json, os, re, glob, random, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'vocab-src', 'exam')
DATA = os.path.join(ROOT, 'vocab', 'data')
NOTE = '依常見考題與教材整理的高頻字，非官方字表'
EXAMS = [  # id, 標題, 說明, CEFR（程度測驗推薦用）
 ('gept-int',  '全民英檢 中級 常考字',        '日常生活、校園與時事主題的高頻字（約 CEFR B1）', 'B1'),
 ('cambridge', '劍橋英檢 PET／FCE 常考字',    '情緒形容詞、日常動詞與常考片語動詞（CEFR B1–B2）', 'B1–B2'),
 ('toeic',     '多益 TOEIC 常考字',           '職場、商務、出差與客服情境的高頻字', 'B1–B2'),
 ('ielts',     '雅思 IELTS 常考字',           '寫作與口說常見議題：教育、環境、社會、都市', 'B2–C1'),
 ('toefl',     '托福 TOEFL 常考字',           '學術閱讀與講座常見的生物、地科、歷史用字', 'B2–C1'),
 ('gre',       'GRE 常考字',                  '研究所程度的高階形容詞與動詞，難度最高', 'C1–C2'),
]
SCHOOL = ['jh7', 'jh8', 'jh9', 'gsat3', 'gsat4', 'gsat5', 'gsat6']

def load_js(path):
    s = open(path, encoding='utf-8').read()
    return json.loads(s[s.index('BUILTIN_BOOKS.push(') + 19: s.rindex(');')])

IRR = {'break': 'broke broken', 'bring': 'brought', 'fall': 'fell fallen', 'find': 'found', 'go': 'went gone',
       'make': 'made', 'run': 'ran', 'take': 'took taken', 'get': 'got gotten', 'give': 'gave given', 'come': 'came'}
def forms_ok(text, w):
    t = text.lower(); w = w.lower()
    first = re.split(r'[ -]', w)[0]
    if any(re.search(r'\b' + f + r'\b', t) for f in IRR.get(first, '').split()): return True
    if ' ' in w or '-' in w: w = max(re.split(r'[ -]', w), key=len)
    stem = re.sub(r'(e|y|le)$', '', w) if len(w) > 4 else w
    return re.search(r'\b' + re.escape(stem), t) is not None

def main():
    errs = []
    bank = {}
    school = {}
    for b in SCHOOL:
        book = load_js(os.path.join(DATA, b + '.js')); school[b] = book['words']
        for w in book['words']:
            bank.setdefault(w['w'].lower(), {k: v for k, v in w.items() if k != 'q'})
    extra = {}
    for f in sorted(glob.glob(os.path.join(SRC, 'extra', '*.txt'))):
        for n, line in enumerate(open(f, encoding='utf-8'), 1):
            line = line.strip()
            if not line or line.startswith('#'): continue
            c = [x.strip() for x in line.split(' || ')]
            where = f'{os.path.basename(f)}:{n}'
            if len(c) != 6: errs.append(f'{where} 欄位數 {len(c)} ≠ 6'); continue
            w, pos, zh, ex, exzh, col = c
            if not all([w, pos, zh, ex, exzh]): errs.append(f'{where} {w}：有空白欄位')
            if not forms_ok(ex, w): errs.append(f'{where} {w}：例句沒有出現該字')
            cols = []
            for x in [x.strip() for x in col.split(';') if x.strip()]:
                if '=' not in x: errs.append(f'{where} {w}：搭配詞「{x}」缺 =中文'); continue
                en, z = x.split('=', 1); cols.append([en.strip(), z.strip()])
            if w.lower() in extra: errs.append(f'{where} {w}：extra 重複')
            extra[w.lower()] = {'w': w, 'pos': pos, 'zh': zh, 'ex': ex, 'exZh': exzh, 'col': cols}
    used_extra = set()
    catalog_exam = []
    for bid, title, desc, cefr in EXAMS:
        words, seen = [], set()
        for n, line in enumerate(open(os.path.join(SRC, bid + '.txt'), encoding='utf-8'), 1):
            k = line.split('#')[0].strip().lower()
            if not k: continue
            if k in seen: errs.append(f'{bid}.txt:{n} {k} 重複'); continue
            seen.add(k)
            e = extra.get(k) or bank.get(k)
            if k in extra: used_extra.add(k)
            if not e: errs.append(f'{bid}.txt:{n} {k}：字庫和 extra 都沒有這個字'); continue
            words.append(e)
        random.Random(bid).shuffle(words)
        full = f'{desc}。{NOTE}'
        js = ('/* 自動產生：python3 tools/build_exam_books.py — 請改 tools/vocab-src/exam/ */\n'
              'BUILTIN_BOOKS.push(' + json.dumps({'id': bid, 'title': title, 'desc': full, 'words': words}, ensure_ascii=False, separators=(',', ':')) + ');\n')
        open(os.path.join(DATA, bid + '.js'), 'w', encoding='utf-8').write(js)
        catalog_exam.append({'id': bid, 'title': title, 'desc': full, 'count': len(words), 'group': 'exam', 'cefr': cefr})
        print(f'{bid}: {len(words)} 字')
    for k in sorted(set(extra) - used_extra): errs.append(f'extra 的 {k} 沒有任何一本書用到')

    # catalog：保留原本的書，換掉／加上檢定書
    cpath = os.path.join(ROOT, 'vocab', 'catalog.js')
    cs = open(cpath, encoding='utf-8').read()
    cat = json.loads(cs[cs.index('['): cs.rindex(']') + 1])
    ids = {b['id'] for b in catalog_exam}
    cat = [b for b in cat if b['id'] not in ids] + catalog_exam
    open(cpath, 'w', encoding='utf-8').write('const VOCAB_CATALOG = ' + json.dumps(cat, ensure_ascii=False, separators=(',', ':')) + ';\n')

    # 程度測驗：國中七年級 → 學測 L6 → GRE，每級 30 個固定候選字（測驗時再隨機抽）
    def pick(words, bid, n=30):
        ws = [w for w in words if ' ' not in w['w'] and '-' not in w['w'] and w.get('zh') and len(w['w']) > 2]
        random.Random('placement-' + bid).shuffle(ws)
        return [[w['w'], w.get('pos', ''), re.split(r'[；;，,]', w['zh'])[0].strip()] for w in ws[:n]]
    gre = load_js(os.path.join(DATA, 'gre.js'))['words']
    bands = [{'id': b, 'words': pick(school[b], b)} for b in SCHOOL] + [{'id': 'gre', 'words': pick(gre, 'gre')}]
    open(os.path.join(DATA, 'placement.js'), 'w', encoding='utf-8').write(
        '/* 自動產生：python3 tools/build_exam_books.py — 每日單字「程度測驗」題庫 */\nvar VR_PLACEMENT=' +
        json.dumps(bands, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('placement:', ', '.join(f"{b['id']} {len(b['words'])}" for b in bands))
    for e in errs: print('  ✗', e)
    sys.exit(1 if errs else 0)

if __name__ == '__main__':
    main()
