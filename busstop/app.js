/* 暖陽單字 BusStop 7000 — 通勤 12 分鐘學測單字
   資料：../vocab/data/gsat1–6.js（大考中心高中英文參考詞彙表 1–6 級，首頁單字遊戲也讀同一份、共用快取）
   音標、英文解釋：../vocab/info/<字首>.js；真人發音：../vocab/audio/<字首>/<slug>.mp3（單字與例句）
   進度存在這台裝置的 localStorage（bs7:state）。 */
'use strict';
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
const dayDate = n => new Date(n * 86400000 + new Date().getTimezoneOffset() * 60000);
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

/* ---------- 圖示（內嵌 SVG，不依賴字型） ---------- */
const P = {
  bus: 'M5 16V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v10M5 16h14M5 16v2a1 1 0 0 0 1 1h1v-3M19 16v2a1 1 0 0 1-1 1h-1v-3M5 11h14M8 13.5h.01M16 13.5h.01',
  sun: 'M12 4V2M12 22v-2M4.9 4.9 3.5 3.5M20.5 20.5l-1.4-1.4M4 12H2M22 12h-2M4.9 19.1l-1.4 1.4M20.5 3.5l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  ticket: 'M3 8a2 2 0 0 0 0 4 2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 0 0-4V6H3v2ZM13 6v12',
  head: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15a2 2 0 0 1 2-2h1v7H6a2 2 0 0 1-2-2v-3ZM20 15a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2v-3Z',
  quiz: 'M5 4h11l3 3v13H5V4ZM8 10h8M8 14h5M14 18l2-2 3 3',
  mark: 'M6 3h12v18l-6-4-6 4V3Z',
  check: 'M5 12.5 10 17 19 7',
  play: 'M8 5v14l11-7L8 5Z',
  pause: 'M8 5v14M16 5v14',
  prev: 'M18 6 9 12l9 6V6ZM6 6v12',
  next: 'M6 6l9 6-9 6V6ZM18 6v12',
  loop: 'M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4',
  speed: 'M12 14l4-4M5 18a8 8 0 1 1 14 0',
  vol: 'M4 9v6h4l5 4V5L8 9H4ZM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  close: 'M6 6l12 12M18 6 6 18',
  route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 15V9a4 4 0 0 1 4-4h2M18 9v6a4 4 0 0 1-4 4h-2',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5ZM4 19a2 2 0 0 1 2-2h13M9 7h6'
};
const I = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;

/* ---------- 資料 ---------- */
const LEVELS = ['gsat1', 'gsat2', 'gsat3', 'gsat4', 'gsat5', 'gsat6'];
/* 路線＝單字書：學測 7000（預設）、國中、檢定考試、Language Lab 小書、老師分享的書。
   每個字的記憶紀錄（S.w）跨路線共用：在國中路線背過的字，換到學測路線就不會再當新字。 */
let W = [], BY = {}, ROUTE = null, SMALL = null;
const LOADED = new Set();
const INFO = {}, infoLoaded = new Set();
window.VOCAB_INFO_ADD = (c, d) => { Object.assign(INFO, d); infoLoaded.add(c); };
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)); }; document.head.appendChild(s); });
const catalog = () => (typeof VOCAB_CATALOG !== 'undefined' ? VOCAB_CATALOG : window.VOCAB_CATALOG) || [];   // catalog.js 用 const 宣告，不在 window 上
async function loadSmall() {   // vocab/books.js 用 const 宣告，所以讀成文字再取出
  if (SMALL) return SMALL;
  try { const src = await (await fetch('../vocab/books.js?v=6')).text(); SMALL = new Function(src.replace(/^\s*const BUILTIN_BOOKS\s*=/m, 'var BUILTIN_BOOKS =') + ';return BUILTIN_BOOKS;')() || []; } catch (e) { SMALL = []; }
  return SMALL;
}
/* 不規則動詞三態（busstop/verbs.js，由 index.html 的動詞題庫產生）：每個動詞一筆，key 用 vf:原形，跟一般單字的記憶紀錄分開 */
let VERBS = null;
async function loadVerbs() {
  if (VERBS) return VERBS;
  if (!window.BS_VERBS) await loadScript('verbs.js?v=1');
  const D0 = window.BS_VERBS || { groups: [], verbs: {} }, words = [];
  D0.groups.forEach((g, gi) => g.w.forEach(v1 => { const v = D0.verbs[v1]; if (!v) return;
    const [zh, v2, v3, ving, past, perf, prog] = v;
    words.push({ k: 'vf:' + v1, w: v1, zh, pos: 'v.', vf: { v2, v3, ving, past, perf, prog, g: gi + 1, gt: g.t, gr: g.r }, ex: past.replace('_', v2.split('/')[0]) }); }));
  VERBS = { id: 'verbs', title: '不規則動詞三態', desc: '105 個常用不規則動詞，依母音變化分 16 組', words };
  return VERBS;
}
const vfForms = w => `${w.w} · ${w.vf.v2} · ${w.vf.v3}`;
const vfHi = (base, form) => form.split('/').map(f => { if (f === base) return esc(f); let a = 0; while (a < base.length && a < f.length && base[a] === f[a]) a++;
  let b = 0; while (b < base.length - a && b < f.length - a && base[base.length - 1 - b] === f[f.length - 1 - b]) b++;
  return esc(f.slice(0, a)) + '<mark>' + esc(f.slice(a, f.length - b)) + '</mark>' + esc(f.slice(f.length - b)); }).join(' / ');
const vfLine = w => `${esc(w.w)} · ${vfHi(w.w, w.vf.v2)} · ${vfHi(w.w, w.vf.v3)}`;
const vfFill = (sent, form) => sent.replace('_', form.split('/')[0]);
/* 暖身的錯誤選項：學生最常犯的錯（全部加 -ed、V2／V3 對調、兩個都寫 V2…） */
function vfWrong(w) {
  const v2 = w.vf.v2.split('/')[0], v3 = w.vf.v3.split('/').pop(), ed = w.w + (/e$/.test(w.w) ? 'd' : 'ed'), right = `${w.vf.v2} · ${w.vf.v3}`;
  const c = [`${ed} · ${ed}`, `${v3} · ${v2}`, `${v2} · ${v2}`, `${v3} · ${v3}`, `${v2} · ${ed}`, `${w.w} · ${v3}`, `${v2} · ${w.w}`, `${ed} · ${v3}`, `${v2} · ${v3.replace(/e?$/, 'en')}`, `${w.vf.ving} · ${w.vf.ving}`];
  return shuffle(c.filter((x, i, a) => x !== right && a.indexOf(x) === i)).slice(0, 3);
}
function routeDef(id) {
  if (id === 'verbs') return { id: 'verbs', title: '不規則動詞三態', sub: '105 個常用不規則動詞，依母音變化分組，一組一組背', books: ['verbs'], group: 'grammar', verbs: true };
  if (!id || id === 'gsat') return { id: 'gsat', title: '學測 7000', sub: '大考中心高中英文參考詞彙表 1–6 級', books: LEVELS, levels: true, group: 'gsat' };
  const c = catalog().find(b => b.id === id);
  if (c && !LEVELS.includes(id)) return { id, title: c.title, sub: c.desc, books: [id], group: c.group === 'exam' ? 'exam' : 'school' };
  const sm = (SMALL || []).find(b => b.id === id); if (sm) return { id, title: sm.title, sub: sm.desc, books: [id], group: 'small' };
  const cu = (S.custom || []).find(b => b.id === id); if (cu) return { id, title: cu.title, sub: cu.desc || '老師分享的單字書', books: [id], group: 'custom' };
  return null;
}
const bookObj = id => (id === 'verbs' ? VERBS : null) || BUILTIN_BOOKS.find(x => x.id === id) || (SMALL || []).find(x => x.id === id) || (S.custom || []).find(x => x.id === id);
async function loadBook(id) {
  if (LOADED.has(id)) return;
  if (id === 'verbs') await loadVerbs();
  if (!bookObj(id)) { if (LEVELS.includes(id) || catalog().some(b => b.id === id)) await loadScript('../vocab/data/' + id + '.js?v=3'); else await loadSmall(); }
  const b = bookObj(id); if (!b) return;
  b.words.forEach(w => { const k = w.k || String(w.w).toLowerCase(); if (!BY[k]) BY[k] = { ...w, k, b: id, lv: LEVELS.indexOf(id) + 1 }; });
  LOADED.add(id);
}
async function useRoute(id) {
  if (id && id !== 'gsat' && !routeDef(id)) await loadSmall();
  const R = routeDef(id) || routeDef('gsat');
  await Promise.all(R.books.map(loadBook));
  const seen = new Set(); W = [];
  R.books.forEach(bid => (bookObj(bid) || { words: [] }).words.forEach(w => {
    const k = w.k || String(w.w).toLowerCase(); if (seen.has(k)) return; seen.add(k);
    const o = { ...(BY[k] || w), k, lv: R.levels ? LEVELS.indexOf(bid) + 1 : (w.vf ? w.vf.g : 1) }; W.push(o); BY[k] = o;
  }));
  ROUTE = R; S.route = R.id;
}
/* 背過的字可能來自別條路線：把它們的書也載進來，暖身、錯題籃才找得到 */
const TRIED = new Set();   // 每本書只試載一次；書裡找不到的字就略過（不會卡住）
function missingBooks() {
  const need = new Set();
  for (const [k, r] of Object.entries(S.w)) if (!BY[k]) { const b = k.startsWith('vf:') ? 'verbs' : r.b || (r.lv ? 'gsat' + r.lv : 'gsat1'); if (!TRIED.has(b)) need.add(b); }
  return need;
}
async function loadLearnedBooks() {
  const need = missingBooks(); need.forEach(b => TRIED.add(b));
  await Promise.all([...need].map(id => loadBook(id).catch(() => {})));
}
const levelLabel = w => w.vf ? `第 ${w.vf.g} 組・${w.vf.gt}` : ROUTE && ROUTE.levels && w.lv ? `大考中心 Level ${w.lv}` : (ROUTE ? ROUTE.title : '');
function loadInfo(word) {
  const c = /^[a-z]/i.test(word) ? word[0].toLowerCase() : '_';
  if (infoLoaded.has(c)) return Promise.resolve();
  return loadScript('../vocab/info/' + c + '.js?v=21').catch(() => {});
}
function fillPh(w) { loadInfo(w.w).then(() => {   // 只補「目前畫面上那個字」的音標與英文解釋
  const p = $('#ph'); if (p && p.dataset.k === w.k && !p.textContent) p.textContent = ph(w);
  const d = $('#edef'); if (d && d.dataset.k === w.k && d.hidden && edef(w)) { d.querySelector('.edef-t').textContent = edef(w); d.dataset.w = edef(w); d.hidden = false; }
}); }
const ph = w => { const e = INFO[w.k] || INFO[w.w]; return e ? (e.us || e.uk || '') : ''; };
/* 英文解釋：本站自寫的學習者版解釋（tools/vocab-src/defs/）；完整解釋連到劍橋字典 */
const edef = w => { const e = INFO[w.k] || INFO[w.w]; return (e && e.def) || ''; };
const cambUrl = w => 'https://dictionary.cambridge.org/search/direct/?datasetsearch=english&q=' + encodeURIComponent(String(w.w).split('/')[0].replace(/\(.*?\)/g, '').trim());
const cambLink = (w, cls) => `<a class="${cls}" href="${esc(cambUrl(w))}" target="_blank" rel="noopener">📖 劍橋字典查完整英文解釋 ↗</a>`;
const POSZH = { 'n.': '名詞', 'v.': '動詞', 'adj.': '形容詞', 'adv.': '副詞', 'prep.': '介係詞', 'conj.': '連接詞', 'pron.': '代名詞', 'art.': '冠詞', 'aux.': '助動詞', 'interj.': '感嘆詞' };
const posZh = p => String(p || '').split('/').map(x => POSZH[x.replace(/[()]/g, '')] || '').filter(Boolean).slice(0, 2).join('、');
const zh1 = w => String(w.zh).split(/[；;]/)[0];

/* ---------- 進度：本機＋（登入時）雲端同步到網站帳號，老師後台看得到 ---------- */
const GUEST_KEY = 'bs7:state', BOOK_ID = 'busstop7000';
let KEY = GUEST_KEY;
const defaultExamYear = () => { const d = new Date(); return d.getMonth() >= 7 ? d.getFullYear() + 2 : d.getFullYear() + 1; };
let S;
const freshState = () => ({ v: 1, start: null, w: {}, days: {}, tickets: 0, stamps: 0, checked: 0, snap: null, mu: 0, set: { rate: 0.9, loop: false, newN: 8, exam: defaultExamYear(), zh: true } });
function loadState() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || S.v !== 1) S = freshState();
  if (S.set.zh === undefined) S.set.zh = true;
}
const save = () => { S.mu = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} schedulePush(); };

/* 雲端：沿用網站帳號（同一個 Supabase 專案），存在 vocab_progress 表 book_id = busstop7000 的一列 */
const CLOUD = { sb: null, user: null, state: 'off', timer: 0, busy: false };
async function cloudInit() {
  const cfg = window.VR_SUPABASE;
  if (!cfg || !window.supabase) return;
  try {
    CLOUD.sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true } });
    const { data: { session } } = await CLOUD.sb.auth.getSession();
    if (!session || !session.user) { CLOUD.state = 'guest'; return; }
    CLOUD.user = session.user;
    KEY = 'bs7:u:' + session.user.id;
    if (!localStorage.getItem(KEY) && localStorage.getItem(GUEST_KEY) && !localStorage.getItem('bs7:adopted')) {
      localStorage.setItem(KEY, localStorage.getItem(GUEST_KEY)); localStorage.setItem('bs7:adopted', session.user.id);   // 第一次登入：把這台裝置原本的進度帶進帳號（只做一次）
    }
    loadState();
    await cloudPull();
  } catch (e) { CLOUD.state = 'error'; console.warn('busstop cloud', e); }
}
async function cloudPull() {
  const { data, error } = await CLOUD.sb.from('vocab_progress').select('words,days,book_data').eq('user_id', CLOUD.user.id).eq('book_id', BOOK_ID).maybeSingle();
  if (error) { CLOUD.state = 'error'; return; }
  CLOUD.state = 'synced';
  if (!data) { if (S.start || Object.keys(S.w).length) schedulePush(10); return; }
  const meta = (data.days || {}).meta || {};
  for (const [k, r] of Object.entries(data.words || {})) if (r && (!S.w[k] || (r.u || 0) > (S.w[k].u || 0))) S.w[k] = r;
  for (const [d, x] of Object.entries(data.days || {})) {
    if (d === 'meta' || !x) continue;
    const y = S.days[d] || {};
    S.days[d] = { ...x, ...y, warm: y.warm || x.warm, news: y.news || x.news, cloze: y.cloze || x.cloze, stamp: y.stamp || x.stamp, ticket: y.ticket || x.ticket };
  }
  ((data.book_data || {}).custom || []).forEach(b => { if (b && b.id && Array.isArray(b.words) && !(S.custom || []).some(x => x.id === b.id)) (S.custom = S.custom || []).push(b); });
  if (meta.migrated && !S.migrated) S.migrated = meta.migrated;
  if ((meta.mu || 0) > (S.mu || 0)) { ['start', 'tickets', 'stamps', 'checked', 'route'].forEach(k => { if (meta[k] !== undefined) S[k] = meta[k]; }); if (meta.set) S.set = { ...S.set, ...meta.set }; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  schedulePush(2000);
}
function schedulePush(ms) { if (!CLOUD.user) return; clearTimeout(CLOUD.timer); CLOUD.timer = setTimeout(cloudPush, ms ?? 4000); }
async function cloudPush() {
  if (!CLOUD.user || CLOUD.busy) return;
  CLOUD.busy = true;
  const cut = today() - 120, days = {};
  for (const [d, x] of Object.entries(S.days)) if (+d >= cut) { const { clozeItems, ...rest } = x; days[d] = rest; }
  days.meta = { route: S.route, routeTitle: ROUTE ? ROUTE.title : '', migrated: S.migrated || 0, start: S.start, tickets: S.tickets, stamps: S.stamps, checked: S.checked, set: S.set, mu: S.mu, unlocked: W.length ? unlocked() : 0, basket: W.length ? basket().length : 0, streak: streak() };
  const now = new Date().toISOString();
  try {
    const { error } = await CLOUD.sb.from('vocab_progress').upsert({ user_id: CLOUD.user.id, book_id: BOOK_ID, book_title: '暖陽單字 BusStop 7000', total: W.length, words: S.w, stars: [], days, book_data: (S.custom || []).length ? { custom: S.custom } : null, last_active: now, updated_at: now }, { onConflict: 'user_id,book_id' });
    CLOUD.state = error ? 'error' : 'synced';
    if (error) { console.warn('busstop push', error); schedulePush(20000); }
  } catch (e) { CLOUD.state = 'error'; schedulePush(20000); }
  CLOUD.busy = false;
  const c = $('#cloudchip'); if (c) c.outerHTML = cloudChip();
}
const cloudChip = () => CLOUD.user
  ? `<p id="cloudchip" class="small" style="margin:10px 2px 0;color:var(--sage-ink)">${CLOUD.state === 'error' ? '⚠️ 雲端同步暫時失敗，進度先存在這台裝置，稍後自動重試' : '☁️ 進度已同步到你的網站帳號，老師後台看得到'}</p>`
  : `<a id="cloudchip" class="welcome" href="../#/home" style="text-decoration:none;margin-top:12px">${I('spark')}<span>目前未登入：進度只存在這台裝置。<b>點這裡登入 English Cat Island</b>，進度就會同步到帳號，老師也看得到。</span></a>`;
const D = () => (S.days[today()] = S.days[today()] || {});
const learned = () => Object.keys(S.w).filter(k => BY[k]);
const unlocked = () => W.filter(w => S.w[w.k] || (ROUTE && ROUTE.levels && S.start && w.lv < S.start.lv)).length;
const basket = () => learned().filter(k => S.w[k].bk);

/* 公車誤點券：漏掉的日子自動用券保住連續天數 */
function processMissed() {
  const t = today();
  if (S.checked >= t - 1) { S.checked = t; return; }
  const doneDays = Object.keys(S.days).map(Number).filter(d => d < t && (S.days[d].stamp || S.days[d].ticket));
  if (doneDays.length) {
    let last = Math.max(...doneDays);
    for (let d = last + 1; d < t && d - last <= 30; d++) {
      if (S.days[d] && (S.days[d].stamp || S.days[d].ticket)) continue;
      if (S.tickets > 0) { S.tickets--; S.days[d] = { ...(S.days[d] || {}), ticket: 1 }; S._usedTicket = (S._usedTicket || 0) + 1; }
      else break;
    }
  }
  S.checked = t; save();
}
function streak() {
  let t = today(), n = 0;
  const ok = d => S.days[d] && (S.days[d].stamp || S.days[d].ticket);
  if (!ok(t)) t--;
  while (ok(t)) { n++; t--; }
  return n;
}
function maybeStamp() {
  const d = D();
  if (d.stamp || !(d.warm && d.news && d.cloze)) return false;
  d.stamp = 1; S.stamps = (S.stamps || 0) + 1;
  let gift = false;
  if (S.stamps % 5 === 0) { S.tickets++; gift = true; }
  save();
  setTimeout(() => toast(gift ? '☀️ 蓋上暖陽印章！滿 5 天，送你 1 張公車誤點券 🎫' : '☀️ 今日路線完成，蓋上暖陽印章！'), 400);
  return true;
}

/* ---------- 改良版 SM-2（反應時間＋對錯自動評分） ---------- */
function grade(k, ok, ms, src) {
  const r = S.w[k] = S.w[k] || { n: 0, ef: 2.5, iv: 0, due: today(), lv: BY[k] ? BY[k].lv : 0, b: BY[k] ? BY[k].b : undefined, seen: today() };
  const q = !ok ? 1 : ms <= 5000 ? 5 : 3;
  r.ef = Math.max(1.3, r.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  let iv;
  if (q === 1) { r.n = 0; iv = 1; r.bk = true; r.bs = (src || 'warm') + '1'; if (src === 'vpast') r.bf = 'v2'; else if (src === 'vperf' || src === 'warm') r.bf = 'v3'; }
  else if (q === 3) { iv = 2; if (src === 'warm') { r.bk = true; r.bs = 'warm3'; } }
  else { r.n++; iv = r.n === 1 ? 1 : r.n === 2 ? 4 : Math.min(60, Math.round((r.iv || 4) * r.ef)); }
  r.iv = iv; r.due = today() + iv; r.ms = Math.round(ms); r.q = q; r.u = Date.now(); r.ld = today();
  save();
  return q;
}

/* ---------- 發音：先用網站的真人 MP3，沒有才用裝置語音 ---------- */
const slug = t => String(t).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const mp3 = t => { const s = slug(t); return s ? '../vocab/audio/' + (/^[a-z]/.test(s) ? s[0] : '_') + '/' + s + '.mp3' : ''; };
const A = new Audio(); A.preload = 'auto';
const zhUrl = w => { const s = slug(w.w); return s ? '../vocab/audio-zh/' + (/^[a-z]/.test(s) ? s[0] : '_') + '/' + s + '.m4a' : ''; };
function tts(text, lang, rate) {
  return new Promise(res => {
    try {
      if (!window.speechSynthesis || document.hidden) return res(false);
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = rate || 1;
      let done = false; const fin = () => { if (!done) { done = true; res(true); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, Math.min(12000, 1500 + text.length * 180));
      speechSynthesis.speak(u);
    } catch (e) { res(false); }
  });
}
function playUrl(url, rate) {
  return new Promise(res => {
    if (!url) return res(false);
    const end = ok => { A.onended = A.onerror = null; res(ok); };
    A.onended = () => end(true); A.onerror = () => end(false);
    A.src = url; A.playbackRate = rate || 1; A.defaultPlaybackRate = rate || 1;
    A.play().catch(() => end(false));
  });
}
async function say(text, rate) { const ok = await playUrl(mp3(text), rate || 1); if (!ok) await tts(text, 'en-US', (rate || 1) * 0.9); }

/* ---------- 共用：選項與干擾項 ---------- */
function distract(w, n, field) {
  let pool = W.filter(x => x.lv === w.lv && x.k !== w.k && zh1(x) !== zh1(w));
  if (pool.length < n * 3) pool = Object.values(BY).filter(x => x.k !== w.k && zh1(x) !== zh1(w));   // 小書或別條路線的字：從所有載入的字裡挑
  const samePos = pool.filter(x => String(x.pos).split('/')[0] === String(w.pos).split('/')[0]);
  const src = samePos.length >= n * 3 ? samePos : pool;
  const out = [], seen = new Set([field === 'w' ? w.w.toLowerCase() : zh1(w)]);
  for (const x of shuffle(src)) { const v = field === 'w' ? x.w.toLowerCase() : zh1(x); if (seen.has(v)) continue; seen.add(v); out.push(x); if (out.length >= n) break; }
  return out;
}
const blankOf = w => { const m = String(w.ex || '').match(new RegExp('\\b' + w.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i')); return m ? m.index : -1; };
const markEx = w => { const i = blankOf(w); return i < 0 ? esc(w.ex) : esc(w.ex.slice(0, i)) + '<mark>' + esc(w.ex.slice(i, i + w.w.length)) + '</mark>' + esc(w.ex.slice(i + w.w.length)); };

/* ---------- 防中斷：狀態快照 ---------- */
let MOD = null; // 目前模組的執行狀態
function snap(extra) { if (!MOD) return; S.snap = { mod: MOD.mod, day: today(), i: MOD.i, items: MOD.items, ...extra }; save(); }
function snapFor(mod) { const s = S.snap; return s && s.mod === mod && s.day === today() ? s : null; }

/* ---------- 版面 ---------- */
function tabbar(active) {
  $('#tabbar').innerHTML = [['home', 'route', '路線首頁'], ['news', 'head', '耳機播報'], ['cloze', 'quiz', '實戰驗收'], ['basket', 'mark', '錯題籃'], ['list', 'book', '單字本']]
    .map(([h, ic, t]) => `<a href="#${h}" class="${active === h ? 'on' : ''}" ${active === h ? 'aria-current="page"' : ''}>${I(ic)}<span>${t}</span></a>`).join('');
}
const focusMode = on => document.body.classList.toggle('focus', !!on);
const qtop = (title, i, n, mod) => `<div class="qtop"><a class="iconbtn" href="#home" aria-label="回路線首頁">${I('back')}</a>
  <div class="grow"><div class="qtitle">${esc(title)}</div><div class="bar"><i style="width:${n ? Math.round(i / n * 100) : 0}%"></i></div></div>
  <span class="saved" title="每一題都會自動存檔">防中斷・已保存</span><span class="num small muted">${Math.min(i + 1, n)} / ${n}</span></div>`;

/* ================= 入站定位（Level 1–6 程度快篩：每級 15 個字，憑第一直覺；12 個秒懂算過關） ================= */
const PL_N = 15, PL_PASS = 12;
let PL = null;
const plSkipped = lv => W.filter(w => w.lv < lv).length;
function plSuggest() { const st = PL.done ? PL.start : PL.lv; return { st, hi: Math.min(6, st + 2) }; }
function placement() {
  focusMode(true); tabbar('');
  if (!PL) PL = { lv: 1, i: 0, words: [0, 1, 2, 3, 4, 5, 6].map(lv => lv ? shuffle(W.filter(w => w.lv === lv && w.zh && !/\s|\//.test(w.w))).slice(0, PL_N) : []), know: {}, miss: {}, passed: {}, done: false };
  const { st, hi } = plSuggest(), w = PL.words[PL.lv][PL.i], skipped = plSkipped(st);
  const kn = PL.know[PL.lv] || 0, ms = PL.miss[PL.lv] || 0;
  const steps = [1, 2, 3, 4, 5, 6].map(lv => { const cls = PL.passed[lv] ? 'ok' : (!PL.done && lv === PL.lv) || (PL.done && lv === PL.start) ? 'now' : '';
    return `<div class="lvstep ${cls}"><span>Lv.${lv}</span>${PL.passed[lv] ? I('check', 'sm') : cls === 'now' ? I('bus', 'sm') : '<i class="ring"></i>'}${PL.know[lv] !== undefined || PL.miss[lv] !== undefined ? `<small class="mono">${PL.know[lv] || 0}/${PL_N}</small>` : ''}</div>`; }).join('');
  const card = PL.done
    ? `<div class="card done-hero"><div class="big-emoji">🚏</div><h1>定位完成：從 Level ${st} 上車</h1><p class="muted" style="margin-top:6px">${st >= 6 ? 'Level 1–5 你都秒懂，直接挑戰最高級！' : '這一站開始的字還不夠熟，從這裡背起最有效率。'}</p></div>`
    : `<article class="card center"><div class="row" style="justify-content:space-between"><span class="chip warm">Level ${PL.lv} 測驗字・第 <span class="mono">${PL.i + 1}/${PL_N}</span> 個</span><button class="iconbtn" data-act="pl-say" aria-label="播放單字發音" style="width:42px;height:42px">${I('vol', 'sm')}</button></div>
        <div class="word" style="margin-top:14px">${esc(w.w)}</div><div class="ph mono" id="ph" data-k="${esc(w.k)}">${esc(ph(w))}</div>
        ${PL.reveal ? `<div class="reveal"><span class="pos">${esc(w.pos)}</span>${esc(w.zh)}</div><p class="muted" style="margin-top:10px">跟你想的意思一樣嗎？</p>` : '<p class="muted" style="margin-top:12px">看到這個單字時，你的第一直覺是？</p>'}
        <div class="bar thin" style="margin-top:12px" aria-label="這一級的進度"><i style="width:${Math.round((kn + ms) / PL_N * 100)}%"></i></div>
        <p class="small muted" style="margin-top:6px">這一級已秒懂 <b class="mono">${kn}</b> 個；${PL_PASS} 個以上就算過關</p></article>
      <div class="opts">${PL.reveal
        ? `<button class="opt sure" data-act="pl-confirm">${I('check')}<b class="grow">沒錯，跟我想的一樣</b>${I('arrow', 'sm')}</button>
        <button class="opt" data-act="pl-forgot">${I('close')}<span class="grow">跟我想的不一樣，算忘記了</span>${I('arrow', 'sm')}</button>`
        : `<button class="opt sure" data-act="pl-know">${I('spark')}<b class="grow">秒懂！認識這個字</b></button>
        <button class="opt" data-act="pl-stop">${I('quiz')}<span class="grow">有點印象，但不太確定</span>${I('arrow', 'sm')}</button>
        <button class="opt" data-act="pl-stop">${I('close')}<span class="grow">完全沒看過這個字</span>${I('arrow', 'sm')}</button>`}</div>`;
  app.innerHTML = `<div class="fade">
    <div class="qtop"><a class="iconbtn" href="${S.start ? '#home' : '#placement'}" data-act="pl-quit" aria-label="返回">${I('back')}</a>
      <div class="grow center"><b class="qtitle" style="font-size:17px;color:var(--ink)">程度快篩測驗</b><div class="small muted">大考中心 1–6 級切入定位</div></div>
      <span class="chip mono">${PL.done ? 6 : PL.lv} / 6</span></div>
    <div class="lvsteps" role="group" aria-label="大考中心字彙分級">${steps}</div>
    <p class="small muted center" style="margin:8px 0 16px">已精熟的基礎單字不浪費時間重複考，幫你定位最適合的上車站點。</p>
    ${card}
    <article class="suggest"><div class="row"><b class="grow">建議切入點：Level ${st}${hi > st ? '–' + hi : ''} 學測核心區</b>${I('bus')}</div>
      <p>${skipped ? `已自動跳過 Level 1${st > 2 ? '–' + (st - 1) : ''}（約 ${skipped.toLocaleString()} 個基礎單字），為你省下約 ${Math.round(skipped / S.set.newN).toLocaleString()} 天重複練習時間！` : '從第一級開始把基礎打穩，一站一站往上搭。'}</p></article>
    <button class="btn primary block" data-act="pl-use" style="margin-top:14px">從 Level ${st} 核心區上車出發 ${I('arrow')}</button>
  </div>`;
  if (w && !PL.done) fillPh(w);
}

/* ================= 路線首頁 ================= */
const SCENES = ['清晨的巷口早餐店', '黃昏河堤', '雨後的校門口', '夜市燈籠街', '海風漁港', '山腰茶園', '老街車站', '港邊燈塔', '圖書館前的榕樹', '稻田邊的小站', '河濱自行車道', '學測考場・終點站'];
function home() {
  focusMode(false); tabbar('home'); MOD = null;
  const t = today(), d = S.days[t] || {}, total = W.length, un = unlocked(), pct = total ? un / total * 100 : 0;
  const examDay = Math.floor(Date.UTC(S.set.exam, 0, 20) / 86400000), left = Math.max(0, examDay - t);
  const remain = Math.max(0, total - un), rounds = remain ? left * S.set.newN / remain : 0;
  const lvRoute = ROUTE.levels, startLv = S.start ? S.start.lv : 3, curLv = nextNewWords(1)[0]?.lv || 6;
  const reviewN = dueList().length, lv2 = Math.min(6, Math.max(curLv, startLv) + 2);
  const stops = [
    { id: 'warm', ic: 'sun', t: '1. 暖身喚醒', s: `3 分鐘・${Math.min(10, Math.max(reviewN, learned().length ? 10 : 0)) || 10} 題記憶曲線快篩`, done: d.warm },
    { id: 'news', ic: 'head', t: '2. 今日新知（耳機模式）', s: `5 分鐘・${S.set.newN} 個新單字・主動播報`, done: d.news },
    { id: 'cloze', ic: 'quiz', t: '3. 實戰驗收（學測模擬）', s: '4 分鐘・情境克漏字 + 詞彙選擇', done: d.cloze }];
  const nowId = (stops.find(s => !s.done) || {}).id;
  const wk = ['一', '二', '三', '四', '五', '六', '日'], dow = (dayDate(t).getDay() + 6) % 7;
  const cal = wk.map((w, k) => { const n = t - dow + k, x = S.days[n] || {}; const cls = x.stamp ? 'stamp' : x.ticket ? 'ticket' : ''; return `<div class="wd">${w}</div>`; }).join('') +
    wk.map((w, k) => { const n = t - dow + k, x = S.days[n] || {}; const cls = [x.stamp ? 'stamp' : x.ticket ? 'ticket' : '', n === t ? 'today' : ''].join(' ');
      return `<div class="d ${cls}" title="${dayDate(n).getMonth() + 1}/${dayDate(n).getDate()}">${x.stamp ? I('sun', 'sm') : x.ticket ? I('ticket', 'sm') : n === t ? I('bus', 'sm') : dayDate(n).getDate()}</div>`; }).join('');
  const station = (S.stamps || 0) + 1, scene = SCENES[(station - 1) % SCENES.length], nextScene = SCENES[station % SCENES.length];
  app.innerHTML = `<div class="fade">
    <a class="backsite" href="../#/home">‹ English Cat Island</a>
    <div class="top"><span class="brand-badge">${I('bus')}</span><div class="brand grow"><b>暖陽單字</b><span>BusStop 7000</span></div>
      <span class="chip warm" title="連續打卡天數">${I('sun', 'sm')} ${streak()} 天</span><span class="chip" title="公車誤點券">${I('ticket', 'sm')} ×${S.tickets}</span>
      <a class="iconbtn" href="#settings" aria-label="設定" style="width:40px;height:40px">${I('gear', 'sm')}</a></div>
    ${S._usedTicket ? `<div class="welcome">${I('ticket')}<span>你漏掉了 ${S._usedTicket} 天，已自動用掉 ${S._usedTicket} 張誤點券，連續天數保住了！</span></div>` : ''}
    <a class="card row routechip" href="#routes"><span class="grow"><span class="small muted">目前路線</span><b>${esc(ROUTE.title)}</b></span><span class="chip warm">換路線 ${I('arrow', 'sm')}</span></a>
    <article class="card progress-card"><div class="head"><h3>${lvRoute ? '7000 單字總進度' : esc(ROUTE.title) + ' 進度'}</h3><span class="num" style="font-weight:800">${pct.toFixed(1)}%</span></div>
      <div class="bar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct.toFixed(1)}%"></i></div>
      <div class="foot"><span>已解鎖 <span class="num">${un.toLocaleString()}</span> / <span class="num">${total.toLocaleString()}</span> 字</span>
        <span>${remain ? (rounds >= 1 ? `學測前可完成 <b>${rounds.toFixed(1)}</b> 輪` : `學測前可背完 <b>${Math.round(rounds * 100)}%</b>`) : '<b>全部解鎖！</b>'}</span></div>
      <p class="small muted" style="margin-top:6px">${lvRoute ? '大考中心高中英文參考詞彙表 1–6 級（俗稱 7000 單字）' : esc(ROUTE.sub || '')}・距 ${S.set.exam} 學測約 ${left} 天</p></article>
    ${cloudChip()}
    <div class="route-head"><h2>今日 12 分鐘公車路線</h2><span class="lvl">${lvRoute ? `Level ${Math.max(curLv, startLv)}–${lv2} 核心區` : esc(ROUTE.title)}</span></div>
    <article class="card route"><img class="scene" src="img/route-bus.webp" alt="清晨暖陽下，公車沿著林蔭大道行駛的插畫" width="960" height="536">
      <div class="stops">${stops.map(s => `<a class="stop ${s.done ? 'done' : s.id === nowId ? 'now' : ''}" href="#${s.id}"><span class="dot">${s.done ? I('check') : I(s.ic)}</span>
        <span class="grow"><b>${s.t}</b><small>${s.s}</small></span>${s.done ? '<span class="tag">已完成</span>' : s.id === nowId ? I('arrow') : ''}</a>`).join('')}</div></article>
    <a class="card row cf-entry" href="#confusable" style="margin-top:14px;text-decoration:none"><span class="cf-entry-ic">📑</span>
      <span class="grow"><b>易混淆字專線・隨身卡</b><br><span class="small muted">202 組最常錯的形近字・同音字・易混片語，點字聽發音</span></span>${I('arrow')}</a>
    <article class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h3>溫柔打卡月曆</h3><span class="small muted">每滿 5 天送 1 張誤點券</span></div>
      <div class="cal" aria-label="本週打卡">${cal}</div>
      <p class="small muted" style="margin-top:10px">${I('sun', 'sm')} 暖陽印章　${I('ticket', 'sm')} 用誤點券保住的日子　${I('bus', 'sm')} 今天</p></article>
    <article class="card scenery" style="margin-top:14px"><span class="big-emoji">🏞️</span><div><div class="no">沿途解鎖風景・第 ${station} 站</div><b>${esc(scene)}</b>
      <p class="small muted">${d.stamp ? `今天已到站！明天巴士開往「${esc(nextScene)}」。` : `完成今日任務，巴士將開往下一站「${esc(nextScene)}」。`}</p></div></article>
    ${basket().length ? `<a class="card row" href="#basket" style="margin-top:14px;text-decoration:none">${I('mark')}<span class="grow"><b>今日錯題籃：${basket().length} 個字</b><br><span class="small muted">聽音拼字，答對就移出錯題籃</span></span>${I('arrow')}</a>` : ''}
  </div>`;
  if (S._usedTicket) { delete S._usedTicket; save(); }
}

/* ---------- 選字 ---------- */
function nextNewWords(n) {
  const startLv = ROUTE && ROUTE.levels && S.start ? S.start.lv : 1, out = [];
  for (const w of W) { if (w.lv < startLv || S.w[w.k]) continue; out.push(w); if (out.length >= n) break; }
  return out;
}
function dueList() {
  const t = today();
  return learned().filter(k => S.w[k].due <= t && S.w[k].seen < t).sort((a, b) => (S.w[b].bk ? 1 : 0) - (S.w[a].bk ? 1 : 0) || S.w[a].due - S.w[b].due);
}

/* ================= 1. 暖身喚醒（聽音辨義＋反應秒數） ================= */
let TICK = 0;
function warm() {
  focusMode(true); tabbar('');
  if (missingBooks().size) { app.innerHTML = '<p class="loading">🚌 整理你背過的字…</p>'; return loadLearnedBooks().then(() => { if (location.hash === '#warm') warm(); }); }
  const d = D();
  if (!MOD || MOD.mod !== 'warm') {
    const sp = snapFor('warm');
    let items = sp && sp.items;
    if (!items) {
      const due = dueList(); const extra = learned().filter(k => !due.includes(k) && S.w[k].seen < today() && (S.w[k].iv || 0) <= 30).sort((a, b) => S.w[a].due - S.w[b].due);
      items = due.concat(extra).slice(0, 10).map(k => ({ k }));
    }
    MOD = { mod: 'warm', items, i: sp ? sp.i : 0, res: sp ? sp.res || [] : [], resumed: !!(sp && sp.i > 0) };
  }
  const M = MOD;
  clearInterval(TICK);
  if (!M.items.length) {
    d.warm = 1; save(); maybeStamp();
    app.innerHTML = `<div class="fade stack"><div class="card done-hero"><div class="big-emoji">🌅</div><h1>還沒有舊單字可以複習</h1><p class="muted" style="margin-top:6px">第一天先從「今日新知」開始，明天起暖身就會出現你背過的字。</p></div>
      <a class="btn primary block" href="#news">${I('head')} 前往第 2 站：耳機播報</a><a class="btn ghost block" href="#home">回路線首頁</a></div>`;
    return;
  }
  if (M.i >= M.items.length) return warmDone();
  snap({ res: M.res });
  const it = M.items[M.i], w = BY[it.k]; if (!w) { M.i++; return warm(); }
  const r = S.w[it.k] || {}, ago = Math.max(1, today() - (r.ld || r.seen || today()));
  if (w.vf && !it.ans) { it.ans = `${w.vf.v2} · ${w.vf.v3}`; it.opts = shuffle([it.ans, ...vfWrong(w)]); }
  const opts = it.opts || (it.opts = shuffle([w.k, ...distract(w, 3, 'zh').map(x => x.k)]));
  const optLabel = o => w.vf ? o : (BY[o].pos ? BY[o].pos + ' ' : '') + BY[o].zh;
  const blind = S.set.blind;
  app.innerHTML = `<div class="fade">
    <div class="qtop"><a class="iconbtn" href="#home" aria-label="返回路線圖">${I('back')}</a>
      <div class="grow"><div class="row" style="justify-content:space-between"><span class="qtitle">第 1 站：暖身喚醒</span><span class="mono small">${M.i + 1} / ${M.items.length}</span></div><div class="bar"><i style="width:${Math.round(M.i / M.items.length * 100)}%"></i></div></div>
      <span class="chip sage mono" id="timer" aria-label="反應時間">0.0s</span></div>
    ${M.resumed ? `<div class="welcome">${I('spark')}<span>歡迎回來，我們繼續第 ${M.i + 1} 題！</span></div>` : ''}
    <article class="card center">
      <div class="row" style="justify-content:space-between"><span class="chip warm">${ago} 天前學過・記憶曲線複習</span><span class="small" style="font-family:var(--display);font-weight:800;color:var(--ink-2)">${w.vf ? '三態快篩' : blind ? '純聽力盲測' : '聽音辨義'}</span></div>
      <button class="listen-big" data-act="w-say" aria-label="播放單字發音">${I('vol')}</button>
      <div class="${blind ? 'blind' : ''}"><div class="word">${esc(w.w)}</div>${w.vf ? `<p class="meaning"><span class="pos">v.</span>${esc(w.zh)}</p><p class="muted" style="margin-top:6px">過去式 · 過去分詞是？</p>` : `<div class="ph mono" id="ph" data-k="${esc(w.k)}">${esc(ph(w))}</div>`}</div>
      <button class="chip" data-act="w-blind" style="margin-top:10px;cursor:pointer">${I('spark', 'sm')} ${blind ? '顯示單字' : '切換純聽力盲測'}</button>
    </article>
    <div class="opts" role="radiogroup" aria-label="詞義選項">${opts.map((k, j) => `<button class="opt" data-act="w-pick" data-k="${j}"><span class="k">${'ABCD'[j]}</span><span class="grow">${esc(optLabel(k))}</span></button>`).join('')}</div>
    <div id="fb"></div></div>`;
  M.resumed = false; M.busy = false;
  fillPh(w);
  M.t0 = performance.now();
  say(w.w, S.set.rate).then(() => { if (!M.busy) M.t0 = performance.now(); });
  TICK = setInterval(() => { const t = $('#timer'); if (!t || M.busy) return clearInterval(TICK); t.textContent = ((performance.now() - M.t0) / 1000).toFixed(1) + 's'; }, 100);
}
function warmPick(j) {
  const M = MOD; if (!M || M.busy) return; M.busy = true; clearInterval(TICK);
  const it = M.items[M.i], w = BY[it.k], right = it.ans || it.k, ok = it.opts[j] === right, ms = performance.now() - M.t0;
  const before = (S.w[it.k] || {}).iv || 0;
  const q = grade(it.k, ok, ms, 'warm'); M.res.push({ k: it.k, ok, q });
  const t = $('#timer'); if (t) t.textContent = (ms / 1000).toFixed(1) + 's';
  document.querySelectorAll('.opt').forEach((b, x) => { b.disabled = true; if (it.opts[x] === right) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', I('check')); } else if (x === j) b.classList.add('wrong'); });
  const iv = S.w[it.k].iv, last = M.i + 1 >= M.items.length;
  const msg = q === 5 ? ['秒答對！已內化為長期記憶', `SM-2 記憶曲線調整：複習間隔從 ${before || 1} 天${iv > (before || 1) ? '拉長至' : '調整為'} ${iv} 天後再見。`]
    : q === 3 ? [`答對了，但想了 ${(ms / 1000).toFixed(1)} 秒`, '記憶有點模糊：2 天後再見一次，也放進今日錯題籃拼字加練。']
    : ['這個字還要再加強', w.vf ? `${vfLine(w)}（${esc(w.zh)}）。${esc(w.vf.gr)} 已放進今日錯題籃，明天暖身優先複習。` : `${esc(w.w)} ＝ ${esc(w.zh)}。已放進今日錯題籃，明天暖身優先複習。`];
  $('#fb').innerHTML = `<article class="feedback ${q === 1 ? 'no' : ''}"><div class="row"><b class="grow">${msg[0]}</b>${q === 5 ? I('spark') : ''}</div><p>${msg[1]}</p></article>
    <button class="btn primary block" data-act="w-next" style="margin-top:12px">${last ? `完成暖身・前往第 2 站耳機播報` : '下一題'} ${I('arrow')}</button>`;
  if (!ok) say(w.vf ? vfForms(w) : w.w, S.set.rate);
  snap({ res: M.res });
}
function warmDone() {
  const M = MOD, d = D(); d.warm = 1; S.snap = null; save(); maybeStamp();
  MOD = null; location.hash = d.news ? '#home' : '#news';
}

/* ================= 2. 今日新知（耳機主動播報） ================= */
let RUN = 0; // 播放序號：換字、暫停時讓舊的播放鏈停下
function news() {
  focusMode(true); tabbar('news');
  const d = D();
  if (!d.newKeys || !d.newKeys.length) { d.newKeys = nextNewWords(S.set.newN).map(w => w.k); save(); }
  if (!d.newKeys.length) {
    app.innerHTML = `<div class="fade stack"><div class="card done-hero"><div class="big-emoji">🏁</div><h1>全部單字都解鎖了！</h1><p class="muted" style="margin-top:6px">接下來每天的暖身與錯題籃會幫你維持記憶。</p></div><a class="btn primary block" href="#home">回路線首頁</a></div>`;
    return;
  }
  if (!MOD || MOD.mod !== 'news') { const sp = snapFor('news'); MOD = { mod: 'news', items: d.newKeys, i: sp ? Math.min(sp.i, d.newKeys.length) : 0, playing: false, phase: '', resumed: !!(sp && sp.i > 0 && !d.news) }; }
  const M = MOD;
  if (M.i >= M.items.length) return newsDone();
  snap();
  const w = BY[M.items[M.i]];
  app.innerHTML = `<div class="fade">
    <div class="qtop"><a class="iconbtn" href="#home" aria-label="回路線首頁">${I('back')}</a><div class="grow"><div class="qtitle">今日新知・耳機模式</div></div>
      <span class="saved">防中斷即時保存中</span><span class="num small muted">${M.i + 1} / ${M.items.length}</span></div>
    ${M.resumed ? `<div class="welcome">${I('spark')}<span>歡迎回來，我們繼續第 ${M.i + 1} 個單字！</span></div>` : ''}
    <div class="card">
      <div class="row" style="justify-content:space-between"><span class="lvl-chip">${esc(levelLabel(w))}</span><span class="small muted">${I('head', 'sm')} 鎖定螢幕可持續播報</span></div>
      ${w.vf ? `<div class="word vfword" style="margin-top:12px">${vfLine(w)}</div>
      <div class="meaning"><span class="pos">v.</span>${esc(w.zh)}</div>
      <p class="small" style="margin-top:8px;color:var(--ink-2)">${esc(w.vf.gr)}</p>
      <div class="ex"><div class="exlabel">過去式 V2</div><div class="en">${esc(w.vf.past.split('_')[0])}<mark>${esc(w.vf.v2.split('/')[0])}</mark>${esc(w.vf.past.split('_').slice(1).join('_'))}</div>
        <div class="exlabel" style="margin-top:10px">完成式／被動 V3</div><div class="en">${esc(w.vf.perf.split('_')[0])}<mark>${esc(w.vf.v3.split('/').pop())}</mark>${esc(w.vf.perf.split('_').slice(1).join('_'))}</div></div>` : `
      <div class="word" style="margin-top:12px">${esc(w.w)}</div><div class="ph" id="ph" data-k="${esc(w.k)}">${esc(ph(w))}</div>
      <div class="meaning"><span class="pos">${esc(w.pos)}</span>${esc(w.zh)}</div>
      ${LEVELS.includes(w.b) ? window.VocabPictures?.render(w.w, "../") || "" : ""}
      <button class="edef" id="edef" data-k="${esc(w.k)}" data-act="sayw" data-w="${esc(edef(w))}"${edef(w) ? '' : ' hidden'}><span class="edef-tag">EN</span><span class="edef-t">${esc(edef(w))}</span></button>
      <p class="camb-row">${cambLink(w, 'camb')}</p>`}
      ${w.ex && !w.vf ? `<div class="ex"><div class="exlabel">學測高頻例句</div><div class="en">${markEx(w)}</div><div class="zh">${esc(w.exZh || '')}</div></div>` : ''}
      ${w.col && w.col.length ? `<p class="small" style="margin-top:12px"><b class="muted">搭配詞</b>　${w.col.slice(0, 2).map(c => `${esc(c[0])}（${esc(c[1])}）`).join('、')}</p>` : ''}
      <div class="shadow-note">${I('head', 'sm')}<span>播報完自動留白 2 秒跟讀</span><span class="gap">2.0s</span></div>
      <div class="toggles"><button class="toggle ${S.set.rate < 1 ? 'on' : ''}" data-act="n-rate">${I('speed', 'sm')} ${S.set.rate < 1 ? '0.9x 清晰慢速' : '1.0x 正常語速'}</button>
        <button class="toggle ${S.set.loop ? 'on' : ''}" data-act="n-loop">${I('loop', 'sm')} 單句循環：${S.set.loop ? '開' : '關'}</button>
        <button class="toggle ${S.set.zh ? 'on' : ''}" data-act="n-zh" style="grid-column:1 / -1">🀄 念中文意思：${S.set.zh ? '開（鎖屏也會念）' : '關（只念英文）'}</button></div>
      <div class="player"><button class="iconbtn" data-act="n-prev" aria-label="上一個單字">${I('prev')}</button>
        <button class="play" data-act="n-play" aria-label="${M.playing ? '暫停' : '播報單字與例句'}">${M.playing ? I('pause') : I('play')}</button>
        <button class="iconbtn" data-act="n-next" aria-label="下一個單字">${I('next')}</button></div>
      <div class="phase" id="phase">${M.playing ? esc(M.phase) : `按 ▶ 開始播報：${w.vf ? '三態' : '單字'} → ${S.set.zh ? '中文 → ' : ''}例句 → 跟讀留白`}</div>
      <div class="dots">${M.items.map((k, j) => `<i class="${j < M.i ? 'done' : j === M.i ? 'on' : ''}"></i>`).join('')}</div>
    </div>
    ${D().news ? '' : `<button class="btn ghost block" data-act="n-skip" style="margin-top:10px">這批字都聽完了，直接去實戰驗收</button>`}
  </div>`;
  M.resumed = false;
  fillPh(w);
  mediaMeta(w);
}
function mediaMeta(w) {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: `${w.w}　${zh1(w)}`, artist: '暖陽單字・今日新知', album: levelLabel(w), artwork: [{ src: '../icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    navigator.mediaSession.setActionHandler('play', () => newsPlay(true));
    navigator.mediaSession.setActionHandler('pause', () => newsStop());
    navigator.mediaSession.setActionHandler('nexttrack', () => newsJump(1));
    navigator.mediaSession.setActionHandler('previoustrack', () => newsJump(-1));
  } catch (e) {}
}
const setPhase = t => { if (MOD) MOD.phase = t; const p = $('#phase'); if (p) p.textContent = t; };
async function newsPlay(fromUser) {
  const M = MOD; if (!M || M.mod !== 'news') return;
  const my = ++RUN; M.playing = true; news();
  if ('mediaSession' in navigator) try { navigator.mediaSession.playbackState = 'playing'; } catch (e) {}
  while (MOD === M && RUN === my && M.i < M.items.length) {
    const w = BY[M.items[M.i]], rate = S.set.rate;
    setPhase(w.vf ? '🔊 三態' : '🔊 單字'); await say(w.vf ? `${w.w}, ${w.vf.v2.split('/')[0]}, ${w.vf.v3.split('/').pop()}` : w.w, rate); if (RUN !== my) return;
    await playUrl('silence-1s.wav', 1); if (RUN !== my) return;
    if (S.set.zh) {
      setPhase('🀄 詞性與中文');
      const okZh = await playUrl(zhUrl(w), rate < 1 ? 0.95 : 1);   // 預錄人聲：鎖屏也會念
      if (!okZh) await tts(`${posZh(w.pos) ? posZh(w.pos) + '，' : ''}${w.zh.replace(/；/g, '，')}`, 'zh-TW', rate < 1 ? 0.95 : 1.05);
      if (RUN !== my) return;
    }
    if (w.vf) { setPhase('📖 過去式例句'); await say(vfFill(w.vf.past, w.vf.v2), rate); if (RUN !== my) return; setPhase('📖 完成式／被動例句'); await say(w.vf.perf.replace('_', w.vf.v3.split('/').pop()), rate); if (RUN !== my) return; }
    else if (w.ex) { setPhase('📖 學測高頻例句'); await say(w.ex, rate); if (RUN !== my) return; }
    setPhase('🗣️ 換你跟讀（留白 2 秒）'); const ok = await playUrl('silence-2s.wav', 1); if (!ok) await new Promise(r => setTimeout(r, 2000)); if (RUN !== my) return;
    markLearned(w.k);
    if (S.set.loop) continue;
    M.i++; snap();
    if (M.i >= M.items.length) break;
    news(); M.playing = true; const pb = app.querySelector('[data-act="n-play"]'); if (pb) { pb.innerHTML = I('pause'); pb.setAttribute('aria-label', '暫停'); }
  }
  if (MOD === M && RUN === my && M.i >= M.items.length) { M.playing = false; newsDone(); }
}
function newsStop() { RUN++; if (MOD) MOD.playing = false; try { A.pause(); speechSynthesis.cancel(); } catch (e) {} if ('mediaSession' in navigator) try { navigator.mediaSession.playbackState = 'paused'; } catch (e) {} if (MOD && MOD.mod === 'news') news(); }
function newsJump(dir) {
  const M = MOD; if (!M || M.mod !== 'news') return;
  const was = M.playing; RUN++; try { A.pause(); speechSynthesis.cancel(); } catch (e) {}
  if (dir > 0) markLearned(M.items[M.i]);
  M.i = Math.max(0, Math.min(M.items.length, M.i + dir)); M.playing = false; snap();
  if (M.i >= M.items.length) return newsDone();
  if (was) newsPlay(); else news();
}
function markLearned(k) { if (!S.w[k]) { S.w[k] = { n: 0, ef: 2.5, iv: 0, due: today(), lv: BY[k].lv, b: BY[k].b, seen: today() }; save(); } }
function newsDone() {
  const d = D(); d.newKeys.forEach(markLearned); d.news = 1; S.snap = null; save(); const stamped = maybeStamp();
  RUN++; MOD = null;
  if ('mediaSession' in navigator) try { navigator.mediaSession.playbackState = 'none'; } catch (e) {}
  const moreN = nextNewWords(S.set.newN).length;
  app.innerHTML = `<div class="fade stack"><div class="card done-hero"><div class="big-emoji">🎧</div><h1>今日 ${d.newKeys.length} 個新字聽完了！</h1>
    <p class="muted" style="margin-top:6px">${d.newKeys.map(k => esc(BY[k].w)).join('・')}</p></div>
    ${moreN ? `<button class="btn primary block" data-act="news-more">${I('spark')} 還有時間？再學 ${moreN} 個新字</button>` : `<div class="card center" style="padding:16px"><p class="muted">🚌 這條路線的新字都背完了！到「換路線」挑下一課，背過的字不會重背。</p><a class="btn ghost block" href="#routes" style="margin-top:10px">換一條路線</a></div>`}
    ${d.cloze ? '' : `<a class="btn ${moreN ? 'ghost' : 'primary'} block" href="#cloze">${I('quiz')} 下一站：實戰驗收</a>`}
    <a class="btn ${d.cloze && !moreN ? 'primary' : 'ghost'} block" href="#home">回路線首頁</a></div>`;
  if (stamped && !moreN) setTimeout(home, 1200);
}

/* ================= 3. 實戰驗收（情境克漏字 2 ＋ 詞彙選擇 3） ================= */
function buildCloze() {
  const d = D();
  let keys = (d.newKeys || []).filter(k => BY[k]);
  if (keys.length < 5) keys = keys.concat(learned().filter(k => !keys.includes(k)).sort((a, b) => S.w[a].due - S.w[b].due)).slice(0, 5);
  keys = shuffle(keys);
  if (keys.some(k => BY[k].vf)) return keys.map((k, i) => { const w = BY[k];   // 動詞三態：過去式句填 V2、完成式／被動句填 V3
    if (!w.vf) return { k, type: 'choice', opts: shuffle([k, ...distract(w, 3, 'w').map(x => x.k)]) };
    const type = i % 2 ? 'vperf' : 'vpast', ans = (type === 'vpast' ? w.vf.v2 : w.vf.v3).split('/')[0];
    const cand = [w.vf.v2, w.vf.v3, w.w, w.vf.ving, w.w + (/e$/.test(w.w) ? 'd' : 'ed')].map(x => x.split('/')[0]).filter((x, j, a) => x !== ans && a.indexOf(x) === j);
    return { k, type, ans, opts: shuffle([ans, ...cand.slice(0, 3)]) }; });
  const withBlank = keys.filter(k => blankOf(BY[k]) >= 0), clozeK = withBlank.slice(0, 2);
  const rest = keys.filter(k => !clozeK.includes(k)).slice(0, 5 - clozeK.length);
  const mk = (k, type) => { const w = BY[k]; return { k, type, opts: shuffle([k, ...distract(w, 3, 'w').map(x => x.k)]) }; };
  return [...clozeK.map(k => mk(k, 'cloze')), ...rest.map(k => mk(k, 'choice'))];
}
function cloze() {
  focusMode(true); tabbar('cloze');
  const d = D();
  if (!d.news && !(d.newKeys && d.newKeys.length) && learned().length < 5) {
    app.innerHTML = `<div class="fade stack"><div class="card done-hero"><div class="big-emoji">🎧</div><h1>先聽完今日新知</h1><p class="muted" style="margin-top:6px">實戰驗收會考今天的新字，先去「耳機模式」聽一輪吧。</p></div><a class="btn primary block" href="#news">${I('head')} 前往今日新知</a></div>`;
    return;
  }
  if (!MOD || MOD.mod !== 'cloze') {
    const sp = snapFor('cloze');
    if (!d.clozeItems || d.cloze && !sp) { d.clozeItems = buildCloze(); save(); }
    MOD = { mod: 'cloze', items: d.clozeItems, i: sp ? sp.i : 0, res: sp ? sp.res || [] : [], resumed: !!(sp && sp.i > 0) };
  }
  const M = MOD;
  if (!M.items.length) { d.cloze = 1; save(); return clozeDone(); }
  if (M.i >= M.items.length) return clozeDone();
  renderQ('實戰驗收');
}
/* 共用題目畫面：日常實戰驗收與龍騰整課測驗共用同一套題型與作答介面 */
function renderQ(title, head) {
  const M = MOD;
  snap({ res: M.res });
  const it = M.items[M.i], w = BY[it.k];
  let body;
  if (it.ans) {
    const sent = it.type === 'vpast' ? w.vf.past : w.vf.perf, i0 = sent.indexOf('_');
    body = `<div class="row" style="justify-content:space-between"><span class="lvl-chip">動詞三態・${it.type === 'vpast' ? '過去式' : '完成式／被動（過去分詞）'}</span><button class="iconbtn" data-act="c-read" aria-label="朗讀句子" disabled>${I('vol')}</button></div>
      <p class="passage" style="margin-top:12px">${esc(sent.slice(0, i0))}<span class="blank" id="blank">( ${esc(w.w)} )</span>${esc(sent.slice(i0 + 1))}</p>
      <p class="small muted" style="margin-top:6px">用括號裡動詞的正確形式（${esc(w.zh)}）</p>`;
  } else if (it.type === 'cloze') {
    const b = blankOf(w);
    body = `<div class="row" style="justify-content:space-between"><span class="lvl-chip">情境克漏字・學測混合題型</span><button class="iconbtn" data-act="c-read" aria-label="朗讀短文" disabled>${I('vol')}</button></div>
      <p class="passage" style="margin-top:12px">${esc(w.ex.slice(0, b))}<span class="blank" id="blank">( 1 )</span>${esc(w.ex.slice(b + w.w.length))}</p>
      <p class="small muted" id="exzh" style="margin-top:6px" hidden>${esc(w.exZh || '')}</p>`;
  } else {
    body = `<span class="lvl-chip">詞彙選擇</span><p class="meaning" style="margin-top:12px"><span class="pos">${esc(w.pos)}</span>${esc(w.zh)}</p><p class="small muted" style="margin-top:4px">哪一個英文字是這個意思？</p>`;
  }
  app.innerHTML = `<div class="fade">${qtop(title, M.i, M.items.length)}
    ${head || ''}
    ${M.resumed ? `<div class="welcome">${I('spark')}<span>歡迎回來，我們繼續第 ${M.i + 1} 題！</span></div>` : ''}
    <div class="card">${body}
      <div class="opts">${it.opts.map((k, j) => `<button class="opt" data-act="c-pick" data-k="${j}"><span class="k">${'ABCD'[j]}</span><span>${it.ans ? esc(k) : `${esc(BY[k].w)}<span class="cz" hidden>（${esc(zh1(BY[k]))}）</span>`}</span></button>`).join('')}</div>
      <div id="fb"></div></div></div>`;
  M.resumed = false; M.busy = false; M.t0 = performance.now();
}
/* ================= 龍騰整課克漏字測驗（把整課單字一次出成完整克漏字卷） ================= */
let LTEXAM = null;
async function ltExam() {
  const info = LTEXAM;
  if (!info) { location.replace('#routes'); return routesView(); }
  focusMode(true); tabbar('');
  if (!MOD || MOD.mod !== 'exam' || MOD.examId !== info.id) {
    app.innerHTML = '<p class="loading">📝 出卷中…</p>';
    try { await loadBook(info.id); } catch (e) {}
    const b = bookObj(info.id) || { words: [] };
    const keys = [...new Set(b.words.map(w => w.k || String(w.w).toLowerCase()))].filter(k => BY[k]);
    const mk = (k, type) => { const w = BY[k]; return { k, type, opts: shuffle([k, ...distract(w, 3, 'w').map(x => x.k)]) }; };
    const items = shuffle(keys).map(k => mk(k, blankOf(BY[k]) >= 0 ? 'cloze' : 'choice'));
    MOD = { mod: 'exam', examId: info.id, items, i: 0, res: [], resumed: false };
  }
  const M = MOD;
  if (!M.items.length) { toast('這一課還沒有可以出題的單字'); location.hash = '#routes'; return; }
  if (M.i >= M.items.length) return ltExamDone();
  renderQ('龍騰整課測驗', `<p class="small muted center" style="margin:-4px 0 10px">${esc(info.title)}・全課 ${M.items.length} 題克漏字卷</p>`);
}
function ltExamDone() {
  const M = MOD, info = LTEXAM;
  const n = M ? M.items.length : 0, right = M ? M.res.filter(r => r.ok).length : 0, wrong = n - right, pct = n ? Math.round(right / n * 100) : 0;
  MOD = null; S.snap = null; save();
  app.innerHTML = `<div class="fade stack"><div class="card done-hero"><div class="big-emoji">${pct === 100 ? '🏆' : pct >= 60 ? '📝' : '💪'}</div>
    <h1>整課驗收：${right} / ${n}</h1>
    <p class="muted" style="margin-top:6px">${esc(info ? info.title : '')}・答對率 ${pct}%${wrong ? `，${wrong} 個答錯的字已放進錯題籃，之後優先複習。` : '，整課全對，太厲害了！'}</p></div>
    <button class="btn primary block" data-act="ex-retry">${I('loop', 'sm')} 再考一次（重新出卷）</button>
    ${basket().length ? `<a class="btn sage block" href="#basket">${I('mark')} 去錯題籃聽音拼寫加練</a>` : ''}
    <a class="btn ghost block" href="#routes">回換路線・選別課</a>
    <a class="btn ghost block" href="#home">回路線首頁</a></div>`;
}
function clozePick(j) {
  const M = MOD; if (!M || M.busy) return; M.busy = true;
  const it = M.items[M.i], w = BY[it.k], right = it.ans || it.k, ok = it.opts[j] === right, ms = performance.now() - M.t0;
  const q = grade(it.k, ok, ms, it.type); M.res.push({ k: it.k, ok, q });
  document.querySelectorAll('.opt').forEach((b, x) => { b.disabled = true; const cz = b.querySelector('.cz'); if (cz) cz.hidden = false; if (it.opts[x] === right) b.classList.add('right'); else if (x === j) b.classList.add('wrong'); });
  const bl = $('#blank'); if (bl) bl.textContent = it.ans || w.w;
  if (it.ans) {
    const L = 'ABCD'[it.opts.indexOf(right)], kind = it.type === 'vpast' ? '過去式' : '過去分詞', sent = vfFill(it.type === 'vpast' ? w.vf.past : w.vf.perf, it.ans);
    $('#fb').innerHTML = `<div class="feedback ${ok ? '' : 'no'}">${ok ? `太棒了！正確答案是 (${L}) ${esc(it.ans)}（${esc(w.w)} 的${kind}）` : `正確答案是 (${L}) <b>${esc(it.ans)}</b>：${esc(w.w)} 的${kind}。已放進今日錯題籃。`}</div>
      <div class="tipbox">${I('spark', 'sm')} ${vfLine(w)}　<span class="small">第 ${w.vf.g} 組：${esc(w.vf.gr)}</span></div>
      <button class="btn primary block" data-act="c-next" style="margin-top:12px">${M.i + 1 < M.items.length ? '下一題' : '完成驗收'} ${I('arrow')}</button>`;
    const rd = app.querySelector('[data-act="c-read"]'); if (rd) rd.disabled = false;
    say(sent, S.set.rate); snap({ res: M.res }); return;
  }
  const ez = $('#exzh'); if (ez) ez.hidden = false;
  const rd = app.querySelector('[data-act="c-read"]'); if (rd) rd.disabled = false;
  const col = w.col && w.col[0];
  $('#fb').innerHTML = `<div class="feedback ${ok ? '' : 'no'}">${ok ? `太棒了！正確答案是 (${'ABCD'[it.opts.indexOf(it.k)]}) ${esc(w.w)}` : `正確答案是 (${'ABCD'[it.opts.indexOf(it.k)]}) <b>${esc(w.w)}</b>：${esc(w.zh)}。已放進今日錯題籃。`}</div>
    ${col ? `<div class="tipbox">${I('spark', 'sm')} 搭配詞提醒：<b>${esc(col[0])}</b>（${esc(col[1])}）是學測作文好用的片語！</div>` : ''}
    <button class="btn primary block" data-act="c-next" style="margin-top:12px">${M.i + 1 < M.items.length ? '下一題' : '完成驗收'} ${I('arrow')}</button>`;
  say(it.type === 'cloze' ? w.ex : w.w, S.set.rate);
  snap({ res: M.res });
}
function clozeDone() {
  const M = MOD, d = D(); d.cloze = 1; S.snap = null; save(); const stamped = maybeStamp();
  const right = M ? M.res.filter(r => r.ok).length : 0, n = M ? M.items.length : 0; MOD = null;
  app.innerHTML = `<div class="fade stack"><div class="card done-hero"><div class="big-emoji">${right === n ? '🏆' : '📝'}</div><h1>驗收完成：${right} / ${n}</h1>
    <p class="muted" style="margin-top:6px">${basket().length ? `錯題籃有 ${basket().length} 個字，明天會優先複習；現在也可以去拼字加練。` : '全部答對，錯題籃是空的！'}</p></div>
    ${basket().length ? `<a class="btn sage block" href="#basket">${I('mark')} 去錯題籃加練</a>` : ''}
    <a class="btn primary block" href="#home">回路線首頁</a></div>`;
  if (stamped) setTimeout(home, 1400);
}

/* 錯題籃要拼的字：一般單字拼原字；動詞三態拼答錯的那個形式（過去式或過去分詞） */
function spellOf(w) {
  if (!w.vf) return { ans: w.w, accept: [String(w.w).toLowerCase()], ex: w.ex || '', label: `${w.pos || ''} ${zh1(w)}` };
  const isV2 = (S.w[w.k] || {}).bf === 'v2', forms = (isV2 ? w.vf.v2 : w.vf.v3).split('/'), ans = isV2 ? forms[0] : forms[forms.length - 1];
  return { ans, accept: forms.map(f => f.toLowerCase()), ex: (isV2 ? w.vf.past : w.vf.perf).replace('_', ans), label: `${w.w} 的${isV2 ? '過去式' : '過去分詞'}（${w.zh}）` };
}
/* ================= 錯題籃：聽音拼字（答錯、猶豫超過 5 秒的字） ================= */
const SRC_ZH = { warm1: '暖身快篩答錯', warm3: '暖身快篩猶豫超過 5 秒', cloze1: '情境克漏字誤選', choice1: '詞彙選擇題答錯', vpast1: '動詞三態：過去式填錯', vperf1: '動詞三態：過去分詞填錯' };
const maskOf = (w, shown) => w.split('').map((c, i) => /[a-z]/i.test(c) ? (i === 0 || i === w.length - 1 || shown.has(i) ? c : '_') : c).join(' ');
function basketView() {
  focusMode(false); tabbar('basket');
  const t = today(), pend = basket(), todayList = learned().filter(k => S.w[k].bk || S.w[k].sp === t);
  if (!MOD || MOD.mod !== 'basket') MOD = { mod: 'basket', items: pend, i: 0, shown: new Set() };
  const M = MOD;
  M.items = M.items.filter(k => S.w[k] && (S.w[k].bk || k === M.items[M.i]));
  const cur = M.items[M.i], w = cur && BY[cur], T = w ? spellOf(w) : null, b = T ? T.ex.indexOf(T.ans) : -1;
  const head = `<div class="top"><span class="brand-badge" style="background:var(--caramel-soft);color:var(--caramel-deep)">${I('mark')}</span><div class="brand grow"><b>今日錯題籃</b><span>拼字複習・隔天優先複習</span></div>
    <span class="chip warm">✏️ ${pend.length} 題待拼寫</span></div>`;
  const card = w ? `<article class="card">
      <div class="row" style="justify-content:space-between"><span class="chip warm mono">拼字複習 ${Math.min(M.i + 1, M.items.length)} / ${M.items.length}</span><button class="chip" data-act="b-say" style="cursor:pointer">${I('vol', 'sm')} 聽發音拼寫</button></div>
      <h2 style="margin-top:12px">${esc(T.label)}</h2>
      <p class="spell-ex">${T.ex && b >= 0 ? `${esc(T.ex.slice(0, b))}<b class="mono" id="mask">${esc(maskOf(T.ans, M.shown))}</b>${esc(T.ex.slice(b + T.ans.length))}` : `<b class="mono" id="mask">${esc(maskOf(T.ans, M.shown))}</b>`}</p>
      <label class="small" for="spell" style="display:block;margin-top:14px;font-family:var(--display);font-weight:800;color:var(--ink-2)">輸入完整英文單字</label>
      <div class="row" style="margin-top:6px"><input class="spell grow" id="spell" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="輸入拼字…"><button class="btn" data-act="b-hint" style="min-height:56px">提示</button></div>
      <div id="fb"></div>
      <button class="btn primary block" data-act="b-check" id="bcheck" style="margin-top:12px">檢查拼字並繼續下一題</button></article>`
    : `<div class="card done-hero"><div class="big-emoji">🧺</div><h2>${todayList.length ? '今天的錯題都拼完了！' : '錯題籃是空的'}</h2><p class="muted" style="margin-top:6px">答錯或猶豫超過 5 秒的字會自動放進來，隔天暖身優先複習。</p></div>`;
  const list = todayList.length ? `<div class="row" style="justify-content:space-between;margin:22px 2px 10px"><h3>今日收錄錯題</h3><span class="small muted">共 ${todayList.length} 個單字</span></div>
    <div class="stack" style="gap:10px">${todayList.map(k => { const r = S.w[k], x = BY[k]; return `<article class="card row" style="padding:14px 16px"><div class="grow"><b style="font-family:var(--display);font-size:17px">${esc(x.w)}</b> <span class="small muted">${esc(x.pos)} ${esc(zh1(x))}</span>
      <div class="small" style="color:var(--caramel-deep)">來源：${esc(SRC_ZH[r.bs] || '答錯的字')}</div></div><span class="chip ${r.bk ? 'warm' : 'sage'}">${r.bk ? '待拼字' : '拼字完成'}</span></article>`; }).join('')}</div>` : '';
  app.innerHTML = `<div class="fade">${head}${card}${list}</div>`;
  if (w) { const inp = $('#spell'); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); basketAct(M.answered ? 'b-next' : 'b-check'); } }); M.answered = false; }
}
function basketAct(act) {
  const M = MOD; if (!M || M.mod !== 'basket') return;
  const w = BY[M.items[M.i]]; if (!w) return;
  const T = spellOf(w), A0 = T.ans;
  if (act === 'b-say') return say(A0, S.set.rate);
  if (act === 'b-hint') { const hid = A0.split('').map((c, i) => i).filter(i => i > 0 && i < A0.length - 1 && /[a-z]/i.test(A0[i]) && !M.shown.has(i)); if (hid.length) { M.shown.add(hid[0]); $('#mask').textContent = maskOf(A0, M.shown); } return; }
  if (act === 'b-check' && !M.answered) {
    const v = $('#spell').value.trim().toLowerCase(); if (!v) { say(A0, S.set.rate); return; }
    M.answered = true;
    const ok = T.accept.includes(v);
    if (ok) { S.w[w.k].bk = false; S.w[w.k].sp = today(); S.w[w.k].due = Math.min(S.w[w.k].due, today() + 1); save(); }
    $('#fb').innerHTML = `<div class="feedback ${ok ? '' : 'no'}" style="margin-top:12px"><div class="row">${ok ? I('check') : ''}<b>${ok ? `拼寫完全正確！${esc(A0)}` : `正確拼法是 ${esc(A0)}`}</b></div><p>${ok ? '已從今日錯題籃移出，明天暖身站將優先再複習一次。' : '先留在錯題籃，等一下或明天再拼一次。'}</p></div>`;
    $('#bcheck').dataset.act = 'b-next'; $('#bcheck').textContent = '繼續下一題';
    if (ok) setTimeout(() => { if (MOD === M && M.answered && location.hash === '#basket') basketAct('b-next'); }, 1600);
    else say(w.w, S.set.rate);
    return;
  }
  if (act === 'b-next') { M.i++; M.shown = new Set(); M.answered = false; if (M.i >= M.items.length) { M.items = basket(); M.i = 0; } basketView(); }
}


/* ================= 加入主畫面＋上下學提醒（06:00、16:30） ================= */
const VAPID_PUB = 'BMgOriCzeN0o-18ToLbUcUFZnexZszJGEufrAfRfRttBruumgTKnmjEctky--wEeQbF2Q_iLxEdNFtDWwdqKn7M';
const UA = navigator.userAgent;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = !/Android/i.test(UA) && (/iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const inAppBrowser = /Line\/|FBAN|FBAV|Instagram|Messenger|MicroMessenger/i.test(UA);
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if ($('#sheet')) showInstallSheet(); });
window.addEventListener('appinstalled', () => { closeSheet(); toast('🚌 已加入主畫面！從桌面的「暖陽單字」打開就能收到上下學提醒'); });
const swReady = () => navigator.serviceWorker.register('../sw.js').then(() => navigator.serviceWorker.ready);
function sheet(html) {
  closeSheet();
  const el = document.createElement('div'); el.id = 'sheet'; el.className = 'sheet-wrap';
  el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h">${html}</div>`;
  document.body.appendChild(el); el.querySelector('button')?.focus({ preventScroll: true });
}
function closeSheet() { $('#sheet')?.remove(); }
const shareIcon = '<svg class="ico sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
function showInstallSheet() {
  let how;
  if (inAppBrowser) how = `<p>你現在是在 <b>LINE／IG 等 App 內建的瀏覽器</b>，這裡沒辦法加入主畫面。</p>
      <ol class="steps"><li>點右上角「⋯」或分享選單</li><li>選「<b>用預設瀏覽器開啟</b>」（iPhone 請用 <b>Safari</b>）</li><li>開啟後再按一次加入主畫面</li></ol>
      <button class="btn primary block" data-act="ins-copy">複製網址</button>`;
  else if (installEvt) how = `<p>一鍵加入，之後從手機桌面就能直接打開。</p><button class="btn primary block" data-act="ins-go">${I('bus')} 加入主畫面</button>`;
  else if (isIOS) how = `<ol class="steps"><li>點瀏覽器的 <b>分享</b> 按鈕 ${shareIcon}（Safari 在畫面下方）</li><li>往下滑，選「<b>加入主畫面</b>」</li><li>右上角點「<b>新增</b>」，桌面就會出現暖陽單字</li></ol>
      <p class="small muted">iPhone 一定要從主畫面打開，才收得到上下學提醒（iOS 16.4 以上）。</p>`;
  else how = `<p>打開瀏覽器選單（⋮），選「<b>安裝應用程式</b>」或「<b>加到主畫面</b>」。</p>`;
  sheet(`<div class="sheet-icon"><img src="icons/icon-192.png" alt="" width="64" height="64"></div>
    <h2 id="sheet-h">把暖陽單字加入主畫面</h2>
    <ul class="perks"><li>像 App 一樣全螢幕，一點就上車</li><li>每天 <b>06:00</b>、<b>16:30</b> 上下學時間跳出提醒</li></ul>
    ${how}<button class="btn ghost block" data-act="ins-later">稍後再說</button>`);
}
async function pushState() {
  if (!pushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  try { const reg = await swReady(); const sub = await reg.pushManager.getSubscription(); return sub && Notification.permission === 'granted' ? 'on' : 'off'; } catch (e) { return 'off'; }
}
function showPushSheet() {
  sheet(`<div class="sheet-icon big-emoji">🔔</div><h2 id="sheet-h">開啟上下學提醒？</h2>
    <p>每天 <b>上午 6:00</b> 和 <b>下午 4:30</b>，公車進站時提醒你背今天的單字。下午如果三站都完成了，就不會再吵你。</p>
    <button class="btn primary block" data-act="push-on">${I('spark')} 開啟提醒</button><button class="btn ghost block" data-act="push-later">稍後再說</button>`);
}
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
async function registerSub(sub) {
  const j = sub.toJSON(), args = { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth };
  if (CLOUD.sb) { const { error } = await CLOUD.sb.rpc('register_push', args); if (error) throw error; return; }
  const cfg = window.VR_SUPABASE; const r = await fetch(cfg.url + '/rest/v1/rpc/register_push', { method: 'POST', headers: { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(r.status);
}
async function enablePush() {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { closeSheet(); toast(perm === 'denied' ? '通知被擋住了：請到手機「設定 → 通知」打開暖陽單字' : '之後可以在設定裡開啟提醒'); return; }
    const reg = await swReady();
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
    await registerSub(sub);
    S.set.push = 'on'; save(); closeSheet(); toast('🔔 已開啟：每天 06:00、16:30 提醒你搭暖陽公車');
  } catch (e) { console.warn('push', e); S.set.push = 'retry'; save(); closeSheet(); toast('提醒設定暫時失敗，下次打開會自動再試'); }
  if (location.hash === '#settings') settings();
}
async function disablePush() {
  try { const reg = await swReady(); const sub = await reg.pushManager.getSubscription(); if (sub) { const ep = sub.endpoint; await sub.unsubscribe(); if (CLOUD.sb) await CLOUD.sb.rpc('unregister_push', { p_endpoint: ep }); } } catch (e) {}
  S.set.push = 'off'; save(); toast('已關閉上下學提醒'); if (location.hash === '#settings') settings();
}
/* 每次打開：沒加入主畫面就先問加入；已加入（或 Android 可直接推播）就問要不要開提醒 */
async function launchAsks() {
  if (!S.start) return;
  if ('serviceWorker' in navigator) swReady().catch(() => {});
  const later = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  if (!isStandalone() && !later('bs7:installLater')) return showInstallSheet();
  if (!pushSupported() || (isIOS && !isStandalone())) return;
  if (Notification.permission === 'granted') {   // 已同意：確保訂閱還在（登入後也順便綁定帳號）
    if (S.set.push !== 'off') try { const reg = await swReady(); const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) }); await registerSub(sub); if (S.set.push !== 'on') { S.set.push = 'on'; save(); } } catch (e) {}
    return;
  }
  if (Notification.permission === 'default' && S.set.push !== 'off' && !later('bs7:pushLater')) showPushSheet();
}

/* ================= 換路線（單字書） ================= */
async function routesView() {
  focusMode(false); tabbar('');
  app.innerHTML = '<p class="loading">🚌 整理路線中…</p>';
  await loadSmall();
  await loadVerbs();
  const cnt = id => { const c = catalog().find(b => b.id === id); const b = bookObj(id); return b ? b.words.length : c ? c.count : 0; };
  const done = id => { const b = bookObj(id); return b ? b.words.filter(w => S.w[w.k || String(w.w).toLowerCase()]).length : null; };
  const gsatTotal = LEVELS.reduce((a, id) => a + cnt(id), 0);
  const row = (id, title, sub, n) => { const on = (S.route || 'gsat') === id, d = done(id);
    return `<div class="card bookrow ${on ? 'on' : ''}"><div class="grow"><b>${esc(title)}</b><div class="small muted">${esc(sub || '')}</div>
      <div class="small muted mono">${n.toLocaleString()} 字${d !== null && d ? ` · 已背 ${d.toLocaleString()}` : ''}</div></div>
      ${on ? '<span class="chip sage">搭乘中</span>' : `<button class="btn" data-act="rt-use" data-id="${esc(id)}" style="min-height:44px">搭這條</button>`}
      ${id.startsWith('c_') || (S.custom || []).some(b => b.id === id) ? `<button class="iconbtn" data-act="rt-del" data-id="${esc(id)}" aria-label="移除這本書" style="width:40px;height:40px">${I('close', 'sm')}</button>` : ''}</div>`; };
  const school = catalog().filter(b => /^jh\d$/.test(b.id)), exam = catalog().filter(b => b.group === 'exam');
  const lungteng = catalog().filter(b => b.group === 'lungteng');
  const ltVols = [...new Set(lungteng.map(b => b.vol))];
  const ltSection = lungteng.length ? `<h3 class="grp">📕 龍騰課本單字（B1–B5 各課）</h3>
    <p class="small muted">照龍騰普高英文課本進度上車，一課就是一條路線。背過的字會和學測主線共用，換課本不會重背。</p>
    ${ltVols.map(v => `<div class="small muted mono" style="margin:12px 0 2px">${esc(v)} 第${['一','二','三','四','五'][v.slice(1) - 1] || v.slice(1)}冊</div>` +
      lungteng.filter(b => b.vol === v).map(b => {
        const ref = b.title.split(/\s+/).slice(0, 2).join('-');   // "B1 L1 Firsts…" → B1-L1；"B1 R1 …" → B1-R1（與考卷生成器的 lessonRef 一致）
        return row(b.id, b.title.replace(/^B\d\s*/, ''), b.desc, b.count) +
          `<button class="btn ghost block" data-act="rt-exam" data-id="${esc(b.id)}" data-title="${esc(b.title)}" style="margin:-6px 0 6px;font-size:14px;min-height:40px">📝 整課克漏字測驗（App 內・全 ${b.count} 字）</button>` +
          `<a class="btn ghost block" href="https://arink393-ai.github.io/vocab-quiz-generator/#lt=${encodeURIComponent(ref)}" target="_blank" rel="noopener" style="margin:0 0 12px;font-size:14px;min-height:40px">🖨️ 出紙本考卷（學測題型卷・考卷生成器）</a>`;
      }).join('')).join('')}` : '';
  const small = (SMALL || []), custom = S.custom || [];
  app.innerHTML = `<div class="fade stack"><div class="row"><a class="iconbtn" href="#home" aria-label="回路線首頁">${I('back')}</a><h1>換路線</h1></div>
    <p class="small muted">每條路線就是一本單字書。背過的字會跨路線記住，換路線不會重背。</p>
    <h3 class="grp">🚌 學測主線</h3>${row('gsat', '學測 7000（大考中心 1–6 級）', '高中生的主線：程度快篩後從適合的 Level 上車', gsatTotal)}
    <a class="btn ghost block" href="#placement">不知道從哪裡開始？做程度快篩</a>
    <h3 class="grp">🔁 文法單字</h3>${row('verbs', '不規則動詞三態', '105 個常用不規則動詞，依母音變化分 16 組，一組一組背 V1・V2・V3', (await loadVerbs()).words.length)}
    <h3 class="grp">📘 國中</h3>${school.map(b => row(b.id, b.title, b.desc, b.count)).join('')}
    ${ltSection}
    <h3 class="grp">🎯 檢定考試常考字</h3>${exam.map(b => row(b.id, b.title, b.desc, b.count)).join('')}
    ${small.length ? `<h3 class="grp">🧪 Language Lab 與精選小書</h3>${small.map(b => row(b.id, b.title, b.desc, b.words.length)).join('')}` : ''}
    <h3 class="grp">🧑‍🏫 老師分享的單字書</h3>${custom.length ? custom.map(b => row(b.id, b.title, b.desc || '老師分享的單字書', b.words.length)).join('') : '<p class="small muted">點老師給的單字書連結，就會出現在這裡。</p>'}
    <a class="btn ghost block" href="../vocab/#teacher">老師：建立單字書並分享給學生 →</a></div>`;
}

/* ================= 單字本：查字、詞根、同義詞、真人影片 ================= */
let LQ = '', LF = 'all', LMAX = 60;
function wordStatus(k) { const r = S.w[k]; if (!r) return 'new'; if (r.bk) return 'basket'; return (r.iv || 0) >= 21 ? 'master' : 'learning'; }
function listView() {
  focusMode(false); tabbar('list');
  const F = { all: '全部', learning: '學習中', basket: '錯題籃', master: '熟記', new: '未學' }, q = LQ.trim().toLowerCase();
  const pool = q ? Object.values(BY).filter(w => (W.includes(w) || S.w[w.k]) && (w.k.includes(q) || String(w.zh || '').includes(q))) : W;
  const words = pool.filter(w => LF === 'all' || wordStatus(w.k) === LF);
  const tag = k => { const st = wordStatus(k), r = S.w[k]; if (st === 'new') return ''; if (st === 'basket') return '<span class="chip warm">錯題籃</span>';
    if (st === 'master') return '<span class="chip sage">熟記</span>'; const d = r.due - today(); return `<span class="chip">${d <= 0 ? '待複習' : d + ' 天後'}</span>`; };
  app.innerHTML = `<div class="fade"><h1>單字本</h1><p class="small muted" style="margin-top:4px">${esc(ROUTE.title)}・${words.length.toLocaleString()} 個${q ? '（搜尋包含你背過的所有字）' : ''}</p>
    <div class="filters">${Object.entries(F).map(([k, v]) => `<button class="chip ${k === LF ? 'warm' : ''}" data-act="lf" data-f="${k}" style="cursor:pointer">${v}</button>`).join('')}</div>
    <input class="spell" id="lsearch" type="search" placeholder="搜尋英文或中文" value="${esc(LQ)}" style="font-size:17px;text-align:left;margin-top:12px">
    <ul class="wlist">${words.slice(0, LMAX).map(w => `<li><button class="wtop" data-act="lx" data-k="${esc(w.k)}"><b>${w.vf ? vfLine(w) : esc(w.w)}</b><span class="grow small muted">${esc(zh1(w))}</span>${tag(w.k)}</button><div class="wmore" hidden></div></li>`).join('') || '<p class="muted center" style="padding:30px 0">沒有符合的單字</p>'}</ul>
    ${words.length > LMAX ? `<button class="btn block" data-act="lmore" style="margin-top:12px">再顯示 ${Math.min(60, words.length - LMAX)} 個（共 ${words.length.toLocaleString()}）</button>` : ''}</div>`;
  const inp = $('#lsearch');
  inp.addEventListener('input', () => { LQ = inp.value; LMAX = 60; const pos = inp.selectionStart; listView(); const n = $('#lsearch'); n.focus(); n.setSelectionRange(pos, pos); });
}
function wordDetail(box, k) {
  const w = BY[k]; if (!w) return;
  if (w.vf) { box.innerHTML = `<p><span class="pos">v.</span>${esc(w.zh)}　<span class="small muted">第 ${w.vf.g} 組：${esc(w.vf.gt)}</span></p><p class="rt">${esc(w.vf.gr)}</p>
      ${[['過去式 V2', w.vf.past, w.vf.v2.split('/')[0]], ['完成式／被動 V3', w.vf.perf, w.vf.v3.split('/').pop()], ['進行式 V-ing', w.vf.prog, w.vf.ving]].filter(x => x[1]).map(([lab, sent, f]) => `<div class="colh">${lab}</div><button class="colrow" data-act="sayw" data-w="${esc(sent.replace('_', f))}"><span>${esc(sent.split('_')[0])}<b>${esc(f)}</b>${esc(sent.split('_').slice(1).join('_'))}</span>${I('vol', 'sm')}</button>`).join('')}`; return; }
  const paint = () => { const d = INFO[k] || INFO[w.w] || {};
    const row = (en, sub) => `<button class="colrow" data-act="sayw" data-w="${esc(en)}"><b>${esc(en)}</b><span>${esc(sub || '')}</span>${I('vol', 'sm')}</button>`;
    const head = `<p><span class="pos">${esc(w.pos || '')}</span>${esc(w.zh)}</p>
      ${LEVELS.includes(w.b) ? window.VocabPictures?.render(w.w, "../") || "" : ""}
      ${d.def ? `<div class="colh">英文解釋</div><button class="edef" data-act="sayw" data-w="${esc(d.def)}"><span class="edef-tag">EN</span><span class="edef-t">${esc(d.def)}</span></button>` : ''}
      <div class="phrow"><button class="chip" data-act="sayw" data-w="${esc(w.w)}" style="cursor:pointer">英 <span class="mono">${esc(d.uk || '')}</span> ${I('vol', 'sm')}</button><button class="chip" data-act="sayw" data-w="${esc(w.w)}" style="cursor:pointer">美 <span class="mono">${esc(d.us || '')}</span> ${I('vol', 'sm')}</button></div>
      ${w.ex ? `<div class="ex" data-act="sayw" data-w="${esc(w.ex)}" style="cursor:pointer"><div class="en">${markEx(w)} ${I('vol', 'sm')}</div><div class="zh">${esc(w.exZh || '')}</div></div>` : ''}`;
    const rtSyn = `${d.rt ? `<div class="colh">詞根拆解</div><p class="rt">${esc(d.rt)}</p>` : ''}
      ${d.syn && d.syn.length ? `<div class="colh">同義詞</div><div class="syns">${d.syn.map(([en, zh]) => `<button class="chip" data-act="sayw" data-w="${esc(en)}" style="cursor:pointer"><b>${esc(en)}</b> ${esc(zh || '')}</button>`).join('')}</div>` : ''}`;
    const tail = `<div class="ygbox" data-w="${esc(w.w)}"><button class="btn block" data-act="yg" style="margin-top:12px">🎬 聽真人怎麼說<span class="small muted">（YouGlish 影片片段）</span></button></div>
      ${cambLink(w, 'btn block camb-btn')}`;
    if (d.near || d.gram || d.ext || d.phr) {   // 進階分頁卡：有補充內容的字（龍騰各課）才分頁
      const tabs = [];
      if (d.der && d.der.length) tabs.push(['衍生字', d.der.map(([en, pos, zh]) => row(en, (pos ? pos + ' ' : '') + zh)).join('')]);
      if (d.near && d.near.length) tabs.push(['近似字', d.near.map(([en, zh, note]) => `<div class="wnear"><button class="colrow" data-act="sayw" data-w="${esc(en)}"><b>${esc(en)}</b><span>${esc(zh || '')}</span>${I('vol', 'sm')}</button>${note ? `<p class="wnote">${esc(note).replace(/★/g, '<span class="wstar">★</span>')}</p>` : ''}</div>`).join('')]);
      if (d.gram) tabs.push(['文法', `<p class="wbox wg">${esc(d.gram)}</p>`]);
      if (d.ext) tabs.push(['延伸用法', `<p class="wbox wu">${esc(d.ext)}</p>`]);
      const phrItems = [...(d.phr || []), ...(w.col || [])];
      if (phrItems.length) tabs.push(['片語', phrItems.map(([en, zh]) => row(en, zh)).join('')]);
      const bar = `<div class="wtabs">${tabs.map(([t], i) => `<button class="wtab ${i ? '' : 'on'}" data-act="wtab" data-i="${i}">${esc(t)}</button>`).join('')}</div>`;
      const panes = tabs.map(([, html], i) => `<div class="wpane ${i ? '' : 'on'}" data-p="${i}">${html}</div>`).join('');
      box.innerHTML = head + rtSyn + `<div class="wrich">${bar}${panes}</div>` + tail;
      return;
    }
    box.innerHTML = head
      + (w.col && w.col.length ? `<div class="colh">常見搭配</div>${w.col.map(([en, zh]) => row(en, zh)).join('')}` : '')
      + (d.der && d.der.length ? `<div class="colh">派生詞</div>${d.der.map(([en, pos, zh]) => row(en, (pos ? pos + ' ' : '') + zh)).join('')}` : '')
      + rtSyn + tail; };
  paint(); loadInfo(w.w).then(() => { if (box.isConnected) paint(); });
}

/* ---------- 真人影片（YouGlish 官方嵌入元件，只播含這個字的那一句） ---------- */
let ygReady, YGW = null, ygN = 0; const trCache = {};
function loadYG() {
  if (window.YG && YG.Widget) return Promise.resolve();
  if (!ygReady) ygReady = new Promise((ok, no) => { window.onYouglishAPIReady = ok; const t = document.createElement('script'); t.src = 'https://youglish.com/public/emb/widget.js'; t.async = true; t.onerror = no; document.head.appendChild(t); setTimeout(() => no(new Error('timeout')), 12000); });
  return ygReady;
}
async function translateZh(text) {
  if (trCache[text]) return trCache[text];
  try { const j = await (await fetch('https://api.mymemory.translated.net/get?langpair=en|zh-TW&q=' + encodeURIComponent(text))).json(); const t = j.responseData && j.responseData.translatedText; if (t && !/MYMEMORY WARNING|INVALID/i.test(t)) return (trCache[text] = t); } catch (e) {}
  return '';
}
async function openYG(box) {
  const word = box.dataset.w, id = 'ygw' + (++ygN);
  if (YGW) { try { YGW.widget.close(); } catch (e) {} YGW = null; }
  box.innerHTML = `<div class="ygframe"><div id="${id}"></div></div><div class="ygcap"><div class="small muted">影片載入中…</div></div>
    <div class="row" style="margin-top:8px"><button class="btn grow" data-act="ygreplay">↻ 再聽一次</button><button class="btn grow" data-act="ygnext">換一個人說 →</button></div>
    <p class="small muted" style="margin-top:6px">影片來自 YouTube，由 <a href="https://youglish.com" target="_blank" rel="noopener">YouGlish</a> 提供 · <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube 服務條款</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google 隱私權政策</a> · 中文為機器翻譯</p>`;
  const cap = box.querySelector('.ygcap');
  try { await loadYG(); } catch (e) { cap.innerHTML = '<div class="small muted">無法載入 YouGlish，請稍後再試（學校網路可能擋了 YouTube）。</div>'; return; }
  if (!document.getElementById(id)) return;
  const me = { armed: true };
  me.widget = new YG.Widget(id, { width: box.clientWidth, components: 16, autoStart: 1, restrictionMode: 1, events: {
    onFetchDone: e => { if (!e.totalResult) cap.innerHTML = '<div class="small muted">找不到這個字的影片片段。</div>'; },
    onVideoChange: () => { me.armed = true; },
    onCaptionChange: async e => {
      if (!me.armed) return; let raw = String(e.caption || '');
      try { raw = decodeURIComponent(raw.replace(/\+/g, ' ')); } catch (_) {}
      raw = raw.replace(/[‎‏]/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
      const plain = raw.replace(/\[\[\[|\]\]\]/g, '');
      cap.innerHTML = `<div>${esc(raw).replace(/\[\[\[(.*?)\]\]\]/g, '<mark>$1</mark>')}</div><div class="small muted zh">翻譯中…</div>`;
      const zh = await translateZh(plain); const z = cap.querySelector('.zh'); if (z) z.textContent = zh || '（翻譯暫時無法取得）';
    },
    onCaptionConsumed: () => { if (me.armed) { me.armed = false; try { me.widget.pause(); } catch (_) {} } } } });
  YGW = me; me.widget.fetch(word, 'english', 'us');
}

/* ---------- 老師分享的單字書連結（#b=…，舊每日單字的連結也適用） ---------- */
async function unpackBook(code) {
  const kind = code[0], bytes = b64u(code.slice(1));
  if (kind === 'j') return new TextDecoder().decode(bytes);
  const out = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  return new TextDecoder().decode(out);
}
async function importBook(code) {
  try {
    const book = JSON.parse(await unpackBook(decodeURIComponent(code)));
    if (!book || typeof book.title !== 'string' || !Array.isArray(book.words) || !book.words.length) throw 0;
    const str = v => typeof v === 'string' ? v.slice(0, 500) : '';
    const taken = new Set([...catalog().map(b => b.id), ...LEVELS, 'gsat', ...((await loadSmall()) || []).map(b => b.id)]);
    book.title = str(book.title); book.desc = str(book.desc);
    book.id = /^[\w-]{1,40}$/.test(book.id || '') && !taken.has(book.id) ? book.id : 'c_' + Date.now().toString(36);
    book.words = book.words.filter(w => w && str(w.w) && str(w.zh)).slice(0, 3000).map(w => {
      const o = { w: str(w.w), zh: str(w.zh) }; ['ph', 'pos', 'ex', 'exZh'].forEach(k => { if (str(w[k])) o[k] = str(w[k]); });
      if (Array.isArray(w.col)) o.col = w.col.filter(c => Array.isArray(c) && str(c[0])).slice(0, 8).map(c => [str(c[0]), str(c[1])]);
      return o; });
    if (!book.words.length) throw 0;
    S.custom = (S.custom || []).filter(b => b.id !== book.id); S.custom.push(book);
    LOADED.delete(book.id); await useRoute(book.id); save();
    history.replaceState(null, '', location.pathname + '#home'); route();
    toast(`🚌 已加入老師的單字書「${book.title}」，現在就搭這條路線`);
  } catch (e) { history.replaceState(null, '', location.pathname + '#home'); route(); toast('連結無法讀取，請跟老師確認連結是否完整'); }
}

/* ---------- 每日單字（舊 App）的進度搬過來：這台裝置＋雲端，只做一次 ---------- */
async function migrateFromVocab() {
  if (S.migrated) return;
  const pre = 'vr:u:' + encodeURIComponent(CLOUD.user ? CLOUD.user.id : 'guest') + ':', prog = {}; let custom = [], bookId = null;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i); if (!key || !key.startsWith(pre)) continue; const rest = key.slice(pre.length);
      try { if (rest.startsWith('vr:p:')) prog[rest.slice(5)] = JSON.parse(localStorage.getItem(key) || '{}');
        else if (rest === 'vr:books') custom = JSON.parse(localStorage.getItem(key) || '[]');
        else if (rest === 'vr:settings') bookId = (JSON.parse(localStorage.getItem(key) || '{}') || {}).bookId; } catch (_) {}
    }
    if (CLOUD.user && CLOUD.sb) {
      const { data } = await CLOUD.sb.from('vocab_progress').select('book_id,words,book_data').eq('user_id', CLOUD.user.id).neq('book_id', BOOK_ID).neq('book_id', 'toeic');   // 多益刷題區的作答紀錄不是單字
      for (const r of data || []) { prog[r.book_id] = { ...(r.words || {}), ...(prog[r.book_id] || {}) }; if (r.book_data && !custom.some(b => b.id === r.book_id)) custom.push(r.book_data); }
    }
  } catch (e) { return; }   // 讀不到就下次再搬
  const IV = [0, 1, 2, 4, 7, 15, 30, 60, 120]; let n = 0;
  for (const [bid, words] of Object.entries(prog)) for (const [w, r] of Object.entries(words || {})) {
    if (!r || typeof r !== 'object') continue; const k = String(w).toLowerCase(); if (S.w[k]) continue;
    const st = r.s >= 99 ? 8 : Math.max(0, Math.min(8, +r.s || 0));
    S.w[k] = { n: Math.min(st, 6), ef: 2.5, iv: IV[st] || 1, due: r.s >= 99 ? today() + 60 : (+r.due || today()), seen: +r.d0 || today() - 1, u: +r.u || 0, b: bid, lv: LEVELS.indexOf(bid) + 1 }; n++;
  }
  custom.forEach(b => { if (b && b.id && Array.isArray(b.words) && !(S.custom || []).some(x => x.id === b.id)) (S.custom = S.custom || []).push(b); });
  if (!S.route && bookId) {
    if (/^gsat[1-6]$/.test(bookId)) { S.route = 'gsat'; if (!S.start) S.start = { lv: +bookId.slice(4), date: today() }; }
    else if (bookId !== 'jh-core') S.route = bookId;
  }
  S.migrated = n || 1; save();
  if (n) setTimeout(() => toast(`📦 已把「每日單字」的 ${n} 個字的進度搬到暖陽單字`), 1200);
}

/* ================= 設定 ================= */
function settings() {
  focusMode(false); tabbar('');
  app.innerHTML = `<div class="fade stack"><div class="row"><a class="iconbtn" href="#home" aria-label="回路線首頁">${I('back')}</a><h1>設定</h1></div>
    <div class="card settings">
      <label><span>每日新字</span><select id="s-new">${[8, 10].map(n => `<option ${n === S.set.newN ? 'selected' : ''} value="${n}">${n} 個</option>`).join('')}</select></label>
      <label><span>我的學測年份</span><select id="s-exam">${[0, 1, 2].map(k => defaultExamYear() - 1 + k).map(y => `<option ${y === S.set.exam ? 'selected' : ''} value="${y}">${y} 年 1 月</option>`).join('')}</select></label>
      <label><span>耳機播報念中文意思</span><select id="s-zh"><option value="1" ${S.set.zh ? 'selected' : ''}>開（鎖屏也會念）</option><option value="0" ${S.set.zh ? '' : 'selected'}>關（只念英文）</option></select></label>
      <label><span>耳機播報語速</span><select id="s-rate"><option value="0.9" ${S.set.rate < 1 ? 'selected' : ''}>0.9x 清晰慢速</option><option value="1" ${S.set.rate >= 1 ? 'selected' : ''}>1.0x 正常語速</option></select></label>
      <div class="srow"><span>上下學提醒<br><small class="muted">每天 06:00、16:30</small></span><span id="pushctl" class="muted small">檢查中…</span></div>
      <div class="srow"><span>加入主畫面</span>${isStandalone() ? '<span class="chip sage">已加入 ✓</span>' : '<button class="btn" data-act="ins-show" style="min-height:44px">看怎麼加入</button>'}</div>
      <div class="srow"><span>目前路線<br><small class="muted">${esc(ROUTE.title)}</small></span><a class="btn" href="#routes" style="min-height:44px">換路線</a></div>
      <label><span>起點站</span><span class="row"><b class="num">Level ${S.start ? S.start.lv : '—'}</b><a class="btn" href="#placement" style="min-height:44px">重新定位</a></span></label>
    </div>
    ${CLOUD.user ? `<p class="small muted">已登入：${esc(CLOUD.user.email || '')}。進度會同步到網站帳號，換手機登入同一個帳號就能接著背，老師後台也看得到。</p>` : '<p class="small muted">目前未登入，進度只存在這台裝置。到 English Cat Island 登入後再回來，就會自動同步到帳號。</p>'}
    ${cloudChip()}
    <button class="btn ghost block" data-act="s-reset" style="margin-top:12px">${CLOUD.user ? '清除這個帳號的暖陽單字進度' : '清除這台裝置的所有進度'}</button>
    <p class="small muted center">單字資料：大學入學考試中心《高中英文參考詞彙表（111 學年度起適用）》第 1–6 級（非營利使用）</p></div>`;
  pushState().then(st => { const el = $('#pushctl'); if (!el) return;
    el.innerHTML = st === 'on' ? '<button class="btn" data-act="push-off" style="min-height:44px">已開啟・關閉</button>'
      : st === 'denied' ? '已被手機封鎖：請到「設定 → 通知」開啟'
      : st === 'unsupported' ? (isIOS ? '先把暖陽單字加入主畫面，從桌面打開才能開啟' : '這個瀏覽器不支援通知')
      : (isIOS && !isStandalone()) ? '先加入主畫面，從桌面打開才能開啟'
      : '<button class="btn primary" data-act="push-on" style="min-height:44px">開啟提醒</button>'; });
  ['s-new', 's-exam', 's-rate', 's-zh'].forEach(id => $('#' + id).addEventListener('change', e => {
    const v = +e.target.value; if (id === 's-new') S.set.newN = v; if (id === 's-exam') S.set.exam = v; if (id === 's-rate') S.set.rate = v; if (id === 's-zh') S.set.zh = !!v; save(); toast('已儲存');
  }));
}

/* ================= 易混淆字專線（隨身卡） ================= */
function confusableView() {
  focusMode(false); tabbar(''); MOD = null;
  const D0 = (typeof BUSSTOP_CONFUSABLE !== 'undefined') ? BUSSTOP_CONFUSABLE : null;
  if (!D0 || !D0.groups) { app.innerHTML = `<div class="fade stack"><div class="qtop"><a class="iconbtn" href="#home" aria-label="回路線首頁">${I('back')}</a><div class="grow"><div class="qtitle">易混淆字專線</div></div></div><p class="loading">資料載入中，請稍候再試。</p></div>`; return; }
  const grp = g => `<section class="cf-grp"><h3 class="cf-h"><span class="cf-ic">${g.icon}</span>${esc(g.key)}<span class="cf-c">${g.items.length}</span></h3>
    <p class="cf-d">${esc(g.desc)}</p>
    <div class="cf-items">${g.items.map(it => `<div class="cf-row" data-s="${esc((it.a + ' ' + it.b + ' ' + it.note).toLowerCase())}">
      <div class="cf-pair"><button class="cf-w a" data-act="sayw" data-w="${esc(it.a)}" title="點一下聽發音">${esc(it.a)}${I('vol', 'sm')}</button><span class="cf-vs">↔</span><button class="cf-w b" data-act="sayw" data-w="${esc(it.b)}" title="點一下聽發音">${esc(it.b)}${I('vol', 'sm')}</button></div>
      <p class="cf-note">${esc(it.note)}</p><span class="cf-src">${esc(it.src)}</span></div>`).join('')}</div></section>`;
  app.innerHTML = `<div class="fade stack">
    <div class="qtop"><a class="iconbtn" href="#home" aria-label="回路線首頁">${I('back')}</a><div class="grow"><div class="qtitle">隨身卡・易混淆字專線</div></div></div>
    <article class="card cf-intro"><h1 class="cf-title">易混淆字總表</h1>
      <p class="cf-sub">龍騰 B1–B5 共 <b>${D0.total}</b> 組高頻易混淆字，依中招方式分類。<b>點單字可聽發音</b>。</p>
      <p class="cf-printonly">暖陽單字 · 龍騰 B1–B5 · 共 ${D0.total} 組高頻易混淆字</p>
      <div class="cf-searchbox">${I('book', 'sm')}<input class="cf-search" type="search" placeholder="搜尋英文或中文…例如 affect、保育、片語" oninput="cfFilter(this.value)" aria-label="搜尋易混淆字"></div>
      <button class="cf-print" type="button" onclick="window.print()">🖨️ 列印版（A4・可存 PDF）</button>
      <p class="cf-printhint small muted">搜尋後再列印，只會印出篩選到的字。</p>
      <p class="cf-empty" hidden>找不到符合「<b></b>」的字。試試別的關鍵字。</p></article>
    <div id="cflist">${D0.groups.map(grp).join('')}</div>
    <p class="small muted center" style="padding:4px 0 10px">同一個字想看例句、文法與延伸用法，到<a href="#list"> 單字本 </a>查即可。</p>
  </div>`;
}
window.cfFilter = function (q) {
  q = (q || '').trim().toLowerCase();
  const list = document.getElementById('cflist'); if (!list) return;
  let shown = 0;
  list.querySelectorAll('.cf-grp').forEach(sec => {
    let n = 0;
    sec.querySelectorAll('.cf-row').forEach(r => { const hit = !q || r.dataset.s.includes(q); r.hidden = !hit; if (hit) n++; });
    sec.hidden = n === 0; shown += n;
  });
  const emp = document.querySelector('.cf-empty');
  if (emp) { emp.hidden = shown !== 0; const b = emp.querySelector('b'); if (b) b.textContent = q; }
};

/* ================= 路由與互動 ================= */
const ROUTES = { home, placement, warm, news, cloze, exam: ltExam, basket: basketView, settings, routes: routesView, list: listView, confusable: confusableView };
function route() {
  if (location.hash.startsWith('#b=')) return importBook(location.hash.slice(3));
  const h = (location.hash.slice(1) || 'home').split('?')[0];
  clearInterval(TICK);
  if (MOD && MOD.mod === 'news' && h !== 'news') { RUN++; try { A.pause(); speechSynthesis.cancel(); } catch (e) {} MOD = null; }
  if (MOD && MOD.mod !== h && !(MOD.mod === 'basket' && h === 'basket')) MOD = null;
  if (h === 'placement' && ROUTE.id !== 'gsat') { useRoute('gsat').then(route); return; }
  if (ROUTE.id === 'gsat' && !S.start && !['placement', 'settings', 'routes', 'list', 'exam', 'confusable'].includes(h)) { location.replace('#placement'); return placement(); }
  (ROUTES[h] || home)();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act;
  if (a === 'ins-go' && installEvt) { installEvt.prompt(); installEvt.userChoice.then(c => { if (c.outcome !== 'accepted') toast('之後可以在設定裡再加入'); installEvt = null; closeSheet(); }); return; }
  if (a === 'ins-later') { try { sessionStorage.setItem('bs7:installLater', '1'); } catch (_) {} closeSheet(); if (!isIOS) launchAsks(); return; }
  if (a === 'ins-copy') { navigator.clipboard?.writeText(location.href.split('#')[0]).then(() => toast('已複製網址，貼到 Safari／Chrome 打開'), () => toast(location.href.split('#')[0])); return; }
  if (a === 'ins-show') return showInstallSheet();
  if (a === 'push-on') return enablePush();
  if (a === 'push-off') return disablePush();
  if (a === 'push-later') { try { sessionStorage.setItem('bs7:pushLater', '1'); } catch (_) {} closeSheet(); return; }
  if (a === 'rt-use') { const id = el.dataset.id; app.innerHTML = '<p class="loading">🚌 換車中…</p>'; useRoute(id).then(() => { save(); toast(`🚌 換到「${ROUTE.title}」`); location.hash = '#home'; route(); }); return; }
  if (a === 'rt-del') { const b = (S.custom || []).find(x => x.id === el.dataset.id); if (b && confirm(`移除「${b.title}」？背過的字的紀錄會保留。`)) { S.custom = S.custom.filter(x => x.id !== b.id); LOADED.delete(b.id); if (S.route === b.id) useRoute('gsat').then(() => { save(); routesView(); }); else { save(); routesView(); } } return; }
  if (a === 'news-more') {   // 學完今日新字後，還有時間就再學一批新字
    const d = D(), extra = nextNewWords(S.set.newN).map(w => w.k);
    if (!extra.length) { toast('這條路線的新字都學完了 🎉'); return; }
    const startI = d.newKeys.length;
    d.newKeys = d.newKeys.concat(extra); S.snap = null; save();
    MOD = { mod: 'news', items: d.newKeys, i: startI, playing: false, phase: '', resumed: false };
    toast(`再出發！這批 ${extra.length} 個新字`);
    return news();
  }
  if (a === 'lf') { LF = el.dataset.f; LMAX = 60; return listView(); }
  if (a === 'lmore') { LMAX += 60; return listView(); }
  if (a === 'lx') { const box = el.nextElementSibling, w = BY[el.dataset.k]; box.hidden = !box.hidden; if (!box.hidden && !box.dataset.done) { box.dataset.done = 1; wordDetail(box, el.dataset.k); } say(w.vf ? vfForms(w) : w.w, S.set.rate); return; }
  if (a === 'sayw') { e.stopPropagation(); return say(el.dataset.w, S.set.rate); }
  if (a === 'wtab') { const box = el.closest('.wrich'); if (!box) return; const i = el.dataset.i;
    box.querySelectorAll('.wtab').forEach(t => t.classList.toggle('on', t === el));
    box.querySelectorAll('.wpane').forEach(p => p.classList.toggle('on', p.dataset.p === i)); return; }
  if (a === 'yg') return openYG(el.closest('.ygbox'));
  if (a === 'ygreplay' || a === 'ygnext') { if (YGW) { YGW.armed = true; try { a === 'ygnext' ? YGW.widget.next() : YGW.widget.replay(); } catch (_) {} } return; }
  if (a === 'pl-say') return say(PL.words[PL.lv][PL.i].w);
  if (a === 'pl-know' && PL && !PL.done && !PL.reveal) { PL.reveal = true; return placement(); }   // 先揭露中文，讓學生自己確認
  if ((a === 'pl-confirm' || a === 'pl-forgot' || a === 'pl-stop') && PL && !PL.done) {
    const lv = PL.lv; PL.reveal = false;
    if (a === 'pl-confirm') PL.know[lv] = (PL.know[lv] || 0) + 1; else PL.miss[lv] = (PL.miss[lv] || 0) + 1;
    PL.i++;
    if ((PL.know[lv] || 0) >= PL_PASS) {   // 過關：直接進下一級
      PL.passed[lv] = 1; PL.i = 0;
      if (lv >= 6) { PL.done = true; PL.start = 6; } else PL.lv++;
    } else if ((PL.miss[lv] || 0) > PL_N - PL_PASS || PL.i >= PL_N) { PL.done = true; PL.start = lv; }   // 不可能過關了：起點站就是這一級
    return placement();
  }
  if (a === 'pl-quit') { e.preventDefault(); if (!S.start) { PL = null; return placement(); } PL = null; location.hash = '#home'; return; }
  if (a === 'pl-use') { const lv = plSuggest().st; S.start = { lv, date: today() }; S.route = 'gsat'; save(); PL = null; toast(`🚌 從 Level ${lv} 上車！`); location.hash = '#home'; setTimeout(launchAsks, 1200); return; }
  if (a === 'w-say') { const it = MOD.items[MOD.i]; return say(BY[it.k].w, S.set.rate); }
  if (a === 'w-pick') return warmPick(+el.dataset.k);
  if (a === 'w-next') { MOD.i++; return warm(); }
  if (a === 'w-blind') { S.set.blind = !S.set.blind; save(); const bl = app.querySelector('.card.center > div:nth-of-type(2)'); if (bl) bl.classList.toggle('blind', S.set.blind); el.innerHTML = `${I('spark', 'sm')} ${S.set.blind ? '顯示單字' : '切換純聽力盲測'}`; const lab = app.querySelector('.card.center .row span.small'); if (lab) lab.textContent = S.set.blind ? '純聽力盲測' : '聽音辨義'; return; }
  if (a === 'n-play') return MOD && MOD.playing ? newsStop() : newsPlay(true);
  if (a === 'n-prev') return newsJump(-1);
  if (a === 'n-next') return newsJump(1);
  if (a === 'n-rate') { S.set.rate = S.set.rate < 1 ? 1 : 0.9; save(); A.playbackRate = S.set.rate; el.classList.toggle('on', S.set.rate < 1); el.innerHTML = `${I('speed', 'sm')} ${S.set.rate < 1 ? '0.9x 清晰慢速' : '1.0x 正常語速'}`; return; }
  if (a === 'n-zh') { S.set.zh = !S.set.zh; save(); el.classList.toggle('on', S.set.zh); el.textContent = `🀄 念中文意思：${S.set.zh ? '開（鎖屏也會念）' : '關（只念英文）'}`; toast(S.set.zh ? '會念中文意思（鎖屏也會念）' : '只念英文單字和例句'); return; }
  if (a === 'n-loop') { S.set.loop = !S.set.loop; save(); el.classList.toggle('on', S.set.loop); el.innerHTML = `${I('loop', 'sm')} 單句循環：${S.set.loop ? '開' : '關'}`; return; }
  if (a === 'n-skip') { RUN++; try { A.pause(); speechSynthesis.cancel(); } catch (e) {} return newsDone(); }
  if (a === 'c-pick') return clozePick(+el.dataset.k);
  if (a === 'c-read') { const it = MOD.items[MOD.i], w = BY[it.k]; return say(it.ans ? vfFill(it.type === 'vpast' ? w.vf.past : w.vf.perf, it.ans) : w.ex, S.set.rate); }
  if (a === 'c-next') { MOD.i++; return (MOD.mod === 'exam' ? ltExam : cloze)(); }
  if (a === 'rt-exam') { LTEXAM = { id: el.dataset.id, title: el.dataset.title }; MOD = null; S.snap = null; location.hash = '#exam'; return; }
  if (a === 'ex-retry') { MOD = null; S.snap = null; return ltExam(); }
  if (a.startsWith('b-')) return basketAct(a);
  if (a === 's-reset') { if (confirm(CLOUD.user ? '確定要清除這個帳號的暖陽單字進度嗎？雲端紀錄也會一起清空，無法復原。' : '確定要清除這台裝置上的所有暖陽單字進度嗎？這個動作無法復原。')) { localStorage.removeItem(KEY); S = freshState(); save(); PL = null; location.hash = '#placement'; } return; }
});
/* 切出去回 LINE、看公車動態後回來：回到原題；正在聽例句就從這個字的開頭重唸 */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (MOD) snap(MOD.res ? { res: MOD.res } : {}); if (CLOUD.user) { clearTimeout(CLOUD.timer); cloudPush(); } return; }
  if (!MOD || !MOD.items || !MOD.items.length || MOD.i >= MOD.items.length) return;
  if (MOD.mod === 'news' && MOD.playing && A.paused) { toast(`歡迎回來，我們繼續第 ${MOD.i + 1} 個單字！`); newsPlay(); }
  else if (MOD.mod === 'warm' || MOD.mod === 'cloze' || MOD.mod === 'exam') toast(`歡迎回來，我們繼續第 ${MOD.i + 1} 題！`);
});

(async function boot() {
  loadState();
  try {
    await Promise.all([cloudInit(), loadScript('../vocab/catalog.js?v=4').catch(() => {})]);
    await migrateFromVocab();
    const q = new URLSearchParams(location.search).get('book');   // ?book=<id>：從外部連結指定路線（例如 Language Lab 章節）
    if (q) { await loadSmall(); if (routeDef(q)) S.route = q; history.replaceState(null, '', location.pathname + location.hash); }
    await useRoute(S.route || 'gsat');
    loadLearnedBooks();
  }
  catch (e) { app.innerHTML = '<div class="card done-hero"><div class="big-emoji">📡</div><h2>單字資料下載失敗</h2><p class="muted" style="margin-top:6px">第一次使用需要連上網路，之後就能離線使用。</p><button class="btn primary block" style="margin-top:14px" onclick="location.reload()">重試</button></div>'; return; }
  processMissed();
  route();
  setTimeout(launchAsks, 900);
})();
