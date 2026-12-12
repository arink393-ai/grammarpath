#!/usr/bin/env python3
"""rg-dict.json：聽力更正遊戲「全文翻譯」用的小字典（單字 → 中文），來源是 vocab/data 的各本單字書。
遊戲更正完後才載入，用來把更正過的字對應的中文加粗；找不到對應時在英文旁邊附字典意思。
單字書更新後重跑：python3 tools/build_rg_dict.py"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOKS = ['gsat1','gsat2','gsat3','gsat4','gsat5','gsat6','jh7','jh8','jh9','gept-int','cambridge','ielts','toefl','toeic','gre']
D = {}
for f in BOOKS:
    t = open(os.path.join(ROOT, 'vocab/data', f + '.js'), encoding='utf-8').read()
    j = json.loads(t[t.index('BUILTIN_BOOKS.push(') + 19:t.rindex(');')])
    for w in j['words']:
        k = w['w'].lower().strip()
        if ' ' in k or not re.fullmatch(r"[a-z][a-z'-]*", k) or len(k) < 4: continue
        D.setdefault(k, re.sub(r'\s+', '', w['zh']))
out = os.path.join(ROOT, 'rg-dict.json')
json.dump(D, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
print(f'rg-dict.json: {len(D)} words, {os.path.getsize(out)//1024} KB')
