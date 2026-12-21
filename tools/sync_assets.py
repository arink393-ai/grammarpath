#!/usr/bin/env python3
"""
讓「離線教材清單」（offline-content.js 的 CORE）與 service worker 的 SHELL 永遠跟頁面實際載入的檔案版本一致。

改了任何 ?v= 版本號之後執行：python3 tools/sync_assets.py
（--check 只檢查不改檔，有不一致時回傳 1，可放進測試）

規則：
  - index.html（及 exams.html、ted.html）裡的 <script src> 與 stylesheet <link href>（同網域）全部列入
  - curriculum/*.json 的版本取自 curriculum-loader.js
  - 單字書資料（vocab/data/*.js）版本取自 busstop/app.js，並檢查 index.html loadWordBank 的 V 一致
  - 單字補充資料（vocab/info/*.js）版本取自 busstop/app.js
  - vocab/index.html 已改成轉址到 busstop/（每日單字 2026-12-19 退役），只快取轉址頁本身
  - 課程詳解（curriculum/notes/*.json）版本取自 lesson-notes.js 的 LN_V
"""
import glob, os, re, sys
from urllib.parse import urljoin

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://x.test/root/'
rd = lambda p: open(os.path.join(REPO, p), encoding='utf-8').read()

def page_assets(page):
    out = []
    for m in re.finditer(r'<(?:script[^>]*src|link[^>]*rel="stylesheet"[^>]*href)="([^"]+)"', rd(page)):
        u = urljoin(urljoin(BASE, page), m.group(1))
        if u.startswith(BASE): out.append(u[len(BASE):])
    return out

def main():
    check = '--check' in sys.argv
    errs = []
    cur_v = re.search(r"curriculum/'\+id\+'\.json\?v=(\d+)", rd('curriculum-loader.js')).group(1)
    # 單字資料由暖陽單字 BusStop 7000（busstop/app.js）讀取；首頁的單字遊戲（loadWordBank）也讀同一份
    bs = rd('busstop/app.js')
    data_v = re.search(r"vocab/data/' \+ id \+ '\.js\?v=(\d+)", bs).group(1)
    info_v = re.search(r"vocab/info/' \+ c \+ '\.js\?v=(\d+)", bs).group(1)
    wb = re.search(r'function loadWordBank\(\)\{.*?const V = (\d+);', rd('index.html'), re.S)
    if not wb: errs.append('index.html 找不到 loadWordBank 的 const V')
    elif wb.group(1) != data_v: errs.append(f'index.html loadWordBank V={wb.group(1)} 與 busstop/app.js 的 vocab/data v={data_v} 不一致')
    notes_v = re.search(r'const LN_V = (\d+);', rd('lesson-notes.js')).group(1)
    shards = sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(REPO, 'vocab', 'info', '*.js')))

    idx = page_assets('index.html')
    # 獨立子頁（歷屆試題、TED 專區）：自成一頁，需各自列入離線清單與 SHELL，否則離線打不開
    EXTRA_PAGES = ['exams.html', 'ted.html']
    extra = list(dict.fromkeys(pp for pg in EXTRA_PAGES for pp in [pg] + page_assets(pg)))
    extra += ['busstop/'] + page_assets('busstop/index.html')
    art = ['art/cat-dex/meme-cats-atlas.webp', 'art/cat-dex/meme-cats-atlas-2.webp', 'art/cat-dex/meme-cats-atlas-3.webp'] + [f'art/island/cats-{i}.webp' for i in range(1,5)] + sorted(os.path.relpath(p, REPO) for p in glob.glob(os.path.join(REPO, 'art/nouns/*')) if p.endswith('.webp')) + sorted(os.path.relpath(p, REPO) for p in glob.glob(os.path.join(REPO, 'art/fables/*.webp')))
    art += sorted(os.path.relpath(p, REPO) for p in glob.glob(os.path.join(REPO, 'art/vocab/*.webp')))
    art += sorted(os.path.relpath(p, REPO) for p in glob.glob(os.path.join(REPO, 'art/writing/*.jpg')))
    # 課程貓咪圖（原本 base64 內嵌在 index.html，2026-10-27 抽成檔案，index 改版時不必重下載）
    art += sorted('art/breeds/'+os.path.basename(f) for f in glob.glob(os.path.join(REPO, 'art', 'breeds', '*.webp')))
    core = ['index.html'] + extra + art + idx + [f'curriculum/{l}.json?v={cur_v}' for l in ('basic', 'intermediate', 'advanced')] + [f'curriculum/notes/{l}.json?v={notes_v}' for l in ('basic', 'intermediate', 'advanced')] + ['vocab/']
    # 閱讀文章內文（readings/<YYYY-MM>.json，打開文章才下載）也要能離線
    m = re.search(r'const READINGS_FILES = (\{[^}]*\});', rd('index.html'))
    if m: core += list(__import__('json').loads(m.group(1)).values())
    else: errs.append('index.html 找不到 READINGS_FILES（請執行 python3 tools/build_readings.py）')
    core = list(dict.fromkeys(core)) + ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2']
    shell = ['./', './index.html'] + ['./' + a for a in extra] + ['./' + a for a in art] + ['./' + a for a in idx] + ['./manifest.webmanifest', './vocab/'] + \
            ['./icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-180.png']
    shell = list(dict.fromkeys(shell))

    # offline-content.js
    oc = rd('offline-content.js')
    new_core = "const CORE=[" + ','.join("'%s'" % c for c in core) + "];"
    oc2 = re.sub(r"const CORE=\[[^\]]*\];", lambda m: new_core, oc, count=1)
    oc2 = re.sub(r"'vocab/data/'\+options\.bookId\+'\.js\?v=\d+'", f"'vocab/data/'+options.bookId+'.js?v={data_v}'", oc2)
    new_info = "const INFO=[" + ','.join("'vocab/info/%s.js?v=%s'" % (s, info_v) for s in shards) + "];"
    if 'const INFO=[' in oc2: oc2 = re.sub(r"const INFO=\[[^\]]*\];", lambda m: new_info, oc2, count=1)
    else: errs.append('offline-content.js 沒有 INFO 清單')
    # sw.js
    sw = rd('sw.js')
    new_shell = 'const SHELL = [\n' + ',\n'.join('  "%s"' % s for s in shell) + '\n];'
    sw2 = re.sub(r'const SHELL = \[[^\]]*\];', lambda m: new_shell, sw, count=1)

    changed = []
    for path, old, new in (('offline-content.js', oc, oc2), ('sw.js', sw, sw2)):
        if old != new:
            changed.append(path)
            if not check: open(os.path.join(REPO, path), 'w', encoding='utf-8').write(new)
    for e in errs: print('✗', e)
    if check:
        if changed: print('✗ 版本清單過期：', ', '.join(changed), '— 請執行 python3 tools/sync_assets.py')
        sys.exit(1 if changed or errs else 0)
    print('已更新：', ', '.join(changed) if changed else '（無變更）')
    if changed and 'sw.js' in changed: print('提醒：記得把 sw.js 的 CACHE 名稱加一版')
    sys.exit(1 if errs else 0)

if __name__ == '__main__':
    main()
