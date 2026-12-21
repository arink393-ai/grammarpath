/* 用法：node build_tN.cjs <N> <outDir> ；讀同資料夾 t<N>L.cjs、t<N>R.cjs（正解放 o[0]），平衡答案位置後輸出 t<N>-listening.js / t<N>-reading.js */
const fs = require('fs'), path = require('path');
const N = process.argv[2], OUT = process.argv[3];
const L = require(`./t${N}L.cjs`), { R, Rids } = require(`./t${N}R.cjs`);
let seed = 20261220 + +N; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const slots = (n, k) => shuffle(Array.from({ length: n }, (_, i) => i % k));
function place(o, target) { const d = shuffle(o.slice(1)); d.splice(target, 0, o[0]); return d; }
function build(sets, kind) {
  const q4 = [], q3 = [];
  sets.forEach(s => { if (s.p === 2) q3.push(s); else if (s.o) q4.push(s); else s.qs.forEach(q => { if (q[1] !== 'POS') q4.push(q); }); });
  const t4 = slots(q4.length, 4), t3 = slots(q3.length, 3);
  const pos = new Map(); q4.forEach((q, i) => pos.set(q, t4[i])); q3.forEach((q, i) => pos.set(q, t3[i]));
  const fix = (o, key) => { const t = pos.get(key); return { opts: place(o, t), a: t }; };
  const V2 = [['M', 'W'], ['W', 'MB'], ['WB', 'M'], ['M', 'WB'], ['W', 'M'], ['MB', 'W']]; let v2 = 0;
  return sets.map((s, i) => {
    const id = kind === 'L' ? `t${N}-l${String(i + 1).padStart(3, '0')}` : `t${N}-r${Rids[i]}`;
    const qq = q => q[1] === 'POS' ? { q: q[0], opts: ['[1]', '[2]', '[3]', '[4]'], a: q[2], ex: q[3] } : (s.p === 6 ? { ...fix(q[0], q), ex: q[1] } : { q: q[0], ...fix(q[1], q), ex: q[2] });
    let r;
    if (s.p === 1) { const f = fix(s.o, s); r = { p: 1, id, img: s.img, alt: s.alt, v: s.v, opts: f.opts, a: f.a, ex: s.ex, src: s.src }; }
    else if (s.p === 2) { const [qv, ov] = V2[v2++ % 6], f = fix(s.o, s); r = { p: 2, id, qv, ov, q: s.q, opts: f.opts, a: f.a, ex: s.ex }; }
    else if (s.p === 3) r = { p: 3, id, lines: s.lines, qs: s.qs.map(qq) };
    else if (s.p === 4) r = { p: 4, id, kind: s.kind, v: s.v, text: s.text, qs: s.qs.map(qq) };
    else if (s.p === 5) { const f = fix(s.o, s); r = { p: 5, id, q: s.q, opts: f.opts, a: f.a, ex: s.ex }; }
    else if (s.p === 6) r = { p: 6, id, kind: s.kind, head: s.head, text: s.text, qs: s.qs.map(qq) };
    else r = { p: 7, id, docs: s.docs.map(([kind, title, text]) => ({ kind, title, text })), qs: s.qs.map(qq) };
    return JSON.stringify(r);
  });
}
const headL = `/* 多益刷題區 模擬測驗 ${N}・聽力（原創題，題型比照新制多益）
   p1 看圖：opts 為四個描述（音檔念出，不顯示）；照片來自 Pexels（src 為原始頁面）；p2 應答：q 問句＋3 個回應；p3 對話；p4 獨白。
   說話者代號：W 美式女聲、M 美式男聲、WB 英式女聲、MB 英式男聲。a = 正解索引（0 起算）。 */
var TOEIC_L${N} = [\n`;
const headR = `/* 多益刷題區 模擬測驗 ${N}・閱讀（原創題，題型比照新制多益）
   p5 句子填空；p6 段落填空（text 內 [1]…[4] 為空格，對應 qs 順序）；p7 閱讀理解（docs 可 1～3 篇）。a = 正解索引。 */
var TOEIC_R${N} = [\n`;
fs.writeFileSync(path.join(OUT, `t${N}-listening.js`), headL + build(L, 'L').join(',\n') + '\n];\n');
fs.writeFileSync(path.join(OUT, `t${N}-reading.js`), headR + build(R, 'R').join(',\n') + '\n];\n');
const cnt = a => a.reduce((c, s) => (c[s.p] = (c[s.p] || 0) + (s.qs ? s.qs.length : 1), c), {});
console.log('ok', JSON.stringify(cnt(L)), JSON.stringify(cnt(R)));
