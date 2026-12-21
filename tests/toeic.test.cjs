/* 多益刷題區（toeic/）：題庫格式、題數、答案位置、圖檔與音檔都要齊全 */
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'toeic', 'data');
const load = f => { const src = fs.readFileSync(path.join(DATA, f), 'utf8'); return new Function(src.replace(/var TOEIC_\w+\s*=/, 'return ') )(); };
const files = fs.readdirSync(DATA).filter(f => f.endsWith('.js'));
const qsOf = s => s.qs ? s.qs : [s];

test('every question is well-formed and ids are unique', () => {
  const ids = new Set();
  for (const f of files) for (const s of load(f)) {
    assert.ok(!ids.has(s.id), 'duplicate id ' + s.id); ids.add(s.id);
    assert.ok(s.p >= 1 && s.p <= 7, s.id);
    for (const q of qsOf(s)) {
      const n = s.p === 2 ? 3 : 4;
      assert.equal(q.opts.length, n, `${s.id} needs ${n} options`);
      assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < n, `${s.id} answer index`);
      assert.ok(q.ex && q.ex.length > 4, `${s.id} explanation`);
      assert.equal(new Set(q.opts).size, n, `${s.id} duplicate option`);
      if (s.p >= 3 && s.p !== 6 || s.p === 7) assert.ok(q.q, `${s.id} question text`);
    }
    if (s.p === 3) assert.ok(s.lines.length >= 4 && s.qs.length === 3, s.id);
    if (s.p === 4) assert.ok(s.text && s.qs.length === 3, s.id);
    if (s.p === 5) assert.ok(s.q.includes('-------'), s.id + ' blank');
    if (s.p === 6) { assert.equal(s.qs.length, 4, s.id); for (let i = 1; i <= 4; i++) assert.ok(s.text.includes(`[${i}]`), `${s.id} blank ${i}`); }
    if (s.p === 7) assert.ok(s.docs.length >= 1 && s.docs.length <= 3 && s.docs.every(d => d.kind && d.text), s.id);
  }
});

test('every mock test follows the real TOEIC layout (100 listening + 100 reading)', () => {
  const count = arr => arr.reduce((m, s) => (m[s.p] = (m[s.p] || 0) + qsOf(s).length, m), {});
  const tests = files.filter(f => /^t\d+-listening\.js$/.test(f)).map(f => f.split('-')[0]);
  assert.ok(tests.length >= 2, 'mock tests found: ' + tests);
  for (const t of tests) {
    assert.deepEqual(count(load(t + '-listening.js')), { 1: 6, 2: 25, 3: 39, 4: 30 }, t);
    assert.deepEqual(count(load(t + '-reading.js')), { 5: 30, 6: 16, 7: 54 }, t);
    const html = fs.readFileSync(path.join(ROOT, 'toeic', 'index.html'), 'utf8'), app = fs.readFileSync(path.join(ROOT, 'toeic', 'app.js'), 'utf8');
    assert.ok(html.includes(`data/${t}-listening.js`) && html.includes(`data/${t}-reading.js`), t + ' script tags');
    assert.ok(app.includes(`id: '${t}'`), t + ' in TESTS');
  }
});

test('answer positions are balanced (no letter used for more than 40%)', () => {
  for (const f of files) {
    const c = [0, 0, 0, 0]; let n = 0;
    for (const s of load(f)) for (const q of qsOf(s)) if (!q.opts.every(o => /^\[\d\]$/.test(o))) { c[q.a]++; n++; }
    for (const k of c) assert.ok(k / n <= 0.4, `${f} answer spread ${c}`);
  }
});

test('Part 1 photos and every listening clip exist', () => {
  for (const f of files.filter(f => f.includes('listening'))) for (const s of load(f)) {
    const has = n => { const f = path.join(ROOT, 'toeic', 'audio', `${s.id}-${n}.mp3`); assert.ok(fs.existsSync(f), `audio ${s.id}-${n}`); assert.ok(fs.statSync(f).size > 2000, `audio ${s.id}-${n} is empty`); };
    if (s.p === 1) { assert.ok(fs.existsSync(path.join(ROOT, 'toeic', 'img', s.img)), 'img ' + s.img); [1, 2, 3, 4].forEach(has); }
    if (s.p === 2) [0, 1, 2, 3].forEach(has);
    if (s.p === 3) s.lines.forEach((_, i) => has(i + 1));
    if (s.p === 4) has(1);
  }
});
