/* 多益刷題區 TOEIC Practice
   題庫：data/t*-listening.js（TOEIC_L*）、data/t*-reading.js（TOEIC_R*），全為原創題。
   音檔：audio/<題組 id>-<n>.mp3（tools/gen_toeic_audio.mjs 用 Kokoro 產生，規則同 clipsOf）。
   進度：localStorage toeic:v1；登入時同步到 vocab_progress（book_id = toeic），老師後台看得到。 */
'use strict';
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = 'ABCD';
const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

/* ---------- 題庫 ---------- */
const TESTS = [
  { id: 't1', title: '模擬測驗 1', L: window.TOEIC_L1 || [], R: window.TOEIC_R1 || [] },
  { id: 't2', title: '模擬測驗 2', L: window.TOEIC_L2 || [], R: window.TOEIC_R2 || [] }
].filter(t => t.L.length || t.R.length);
const SETS = TESTS.flatMap(t => [...t.L, ...t.R].map(s => ({ ...s, test: t.id })));
const PARTS = {
  1: { name: 'Part 1 照片描述', en: 'Photographs', sec: 'L', tip: '看照片，聽四個描述，選出最符合的一個（選項不印在題本上）。' },
  2: { name: 'Part 2 應答問題', en: 'Question-Response', sec: 'L', tip: '聽一句問句或陳述，選出最適當的回應（A–C）。' },
  3: { name: 'Part 3 簡短對話', en: 'Conversations', sec: 'L', tip: '聽兩到三人的對話，每段回答 3 題。' },
  4: { name: 'Part 4 簡短獨白', en: 'Talks', sec: 'L', tip: '聽廣播、留言、演說等獨白，每段回答 3 題。' },
  5: { name: 'Part 5 句子填空', en: 'Incomplete Sentences', sec: 'R', tip: '選出最適合填入句子的字或片語：詞性、時態、介系詞、字彙。' },
  6: { name: 'Part 6 段落填空', en: 'Text Completion', sec: 'R', tip: '短文有 4 個空格，其中一題要選出最適合插入的整句。' },
  7: { name: 'Part 7 閱讀理解', en: 'Reading Comprehension', sec: 'R', tip: '單篇、雙篇、三篇文章，找出文中的資訊回答問題。' }
};
/* 每個題組攤平成一題一題：單題型（p1/p2/p5）題號＝題組 id；題組型＝id-1、id-2… */
const qsOf = s => s.qs ? s.qs.map((q, i) => ({ ...q, qid: s.id + '-' + (i + 1) })) : [{ q: s.q, opts: s.opts, a: s.a, ex: s.ex, qid: s.id }];
const allQ = sec => SETS.filter(s => PARTS[s.p].sec === sec).flatMap(qsOf);
const TARGET = 1000;   // 目標題數（持續擴充）

/* ---------- 進度 ---------- */
const GUEST = 'toeic:v1';
let KEY = GUEST, S;
function loadS() { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== 1) S = { v: 1, ans: {}, mocks: [], mu: 0 }; }
function save() { S.mu = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} schedulePush(); }
function record(qid, choice, ok) { S.ans[qid] = { c: choice, ok: ok ? 1 : 0, t: today(), n: ((S.ans[qid] || {}).n || 0) + 1, w: ok ? ((S.ans[qid] || {}).w || 0) : ((S.ans[qid] || {}).w || 0) + 1 }; save(); }
const statOf = list => { const done = list.filter(q => S.ans[q.qid]); return { total: list.length, done: done.length, ok: done.filter(q => S.ans[q.qid].ok).length }; };
const wrongList = () => SETS.filter(s => qsOf(s).some(q => S.ans[q.qid] && !S.ans[q.qid].ok));

/* ---------- 雲端同步（同一個網站帳號） ---------- */
const CLOUD = { sb: null, user: null, timer: 0 };
async function cloudInit() {
  const cfg = window.VR_SUPABASE; if (!cfg || !window.supabase) return;
  try {
    CLOUD.sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true } });
    const { data: { session } } = await CLOUD.sb.auth.getSession();
    if (!session) return;
    CLOUD.user = session.user; KEY = 'toeic:u:' + session.user.id;
    if (!localStorage.getItem(KEY) && localStorage.getItem(GUEST) && !localStorage.getItem('toeic:adopted')) { localStorage.setItem(KEY, localStorage.getItem(GUEST)); localStorage.setItem('toeic:adopted', session.user.id); }
    loadS();
    const { data } = await CLOUD.sb.from('vocab_progress').select('words,days').eq('user_id', session.user.id).eq('book_id', 'toeic').maybeSingle();
    if (data) {
      for (const [k, r] of Object.entries(data.words || {})) if (r && (!S.ans[k] || (r.n || 0) > (S.ans[k].n || 0))) S.ans[k] = r;
      const m = (data.days || {}).mocks || []; m.forEach(x => { if (!S.mocks.some(y => y.at === x.at)) S.mocks.push(x); });
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    }
  } catch (e) { console.warn('toeic cloud', e); }
}
function schedulePush() { if (!CLOUD.user) return; clearTimeout(CLOUD.timer); CLOUD.timer = setTimeout(cloudPush, 3000); }
async function cloudPush() {
  if (!CLOUD.user) return;
  const lq = allQ('L'), rq = allQ('R'), ls = statOf(lq), rs = statOf(rq), now = new Date().toISOString();
  const days = { mocks: S.mocks.slice(-20), meta: { L: ls, R: rs, last: today() } };
  try { await CLOUD.sb.from('vocab_progress').upsert({ user_id: CLOUD.user.id, book_id: 'toeic', book_title: '多益刷題區', total: lq.length + rq.length, words: S.ans, stars: [], days, book_data: null, last_active: now, updated_at: now }, { onConflict: 'user_id,book_id' }); } catch (e) {}
}

/* ---------- 聽力播放：一個題組＝一串音檔，依序播放 ---------- */
function clipsOf(s) {
  const f = n => `audio/${s.id}-${n}.mp3${s.av ? '?v=' + s.av : ''}`;   // av：重錄過的題組換版號，避免舊快取
  if (s.p === 1) return s.opts.map((o, i) => ({ src: f(i + 1), text: `${L[i]}. ${o}` }));
  if (s.p === 2) return [{ src: f(0), text: s.q }, ...s.opts.map((o, i) => ({ src: f(i + 1), text: `${L[i]}. ${o}` }))];
  if (s.p === 3) return s.lines.map((ln, i) => ({ src: f(i + 1), text: ln[1] }));
  if (s.p === 4) return [{ src: f(1), text: s.text }];
  return [];
}
const AUD = new Audio(); let PLAY = 0;
/* onState(k, i, m)：k = 'playing' | 'done' | 'blocked'（瀏覽器擋自動播放，要學生按 ▶） */
function playSet(s, onState) {
  const my = ++PLAY, list = clipsOf(s); let i = 0;
  const next = () => {
    if (my !== PLAY) return;
    if (i >= list.length) { onState && onState('done'); return; }
    const c = list[i++]; let moved = false, dog = 0;
    const go = ms => { if (moved || my !== PLAY) return; moved = true; clearTimeout(dog); setTimeout(next, ms); };
    onState && onState('playing', i, list.length);
    const tts = () => { try { const u = new SpeechSynthesisUtterance(c.text); u.lang = 'en-US'; u.rate = .95; u.onend = () => go(500); speechSynthesis.speak(u);
        dog = setTimeout(() => go(0), 3000 + c.text.length * 120);   // iOS 偶爾不觸發 onend，保底往下走
      } catch (e) { go(300); } };
    AUD.onended = () => go(s.p === 3 ? 350 : 700);
    AUD.onerror = tts;
    AUD.src = c.src;
    AUD.play().catch(err => { if (my !== PLAY) return; if (err && err.name === 'NotAllowedError') { PLAY++; onState && onState('blocked'); } else tts(); });
  };
  next();
}
function stopAudio() { PLAY++; try { AUD.pause(); speechSynthesis.cancel(); } catch (e) {} }

/* ---------- 題目畫面 ---------- */
function transcript(s) {
  if (s.p === 1) return s.opts.map((o, i) => `<p><span class="sp">(${L[i]})</span>${esc(o)}</p>`).join('');
  if (s.p === 2) return `<p><span class="sp">Q</span>${esc(s.q)}</p>` + s.opts.map((o, i) => `<p><span class="sp">(${L[i]})</span>${esc(o)}</p>`).join('');
  if (s.p === 3) return s.lines.map(([sp, t]) => `<p><span class="sp">${sp.startsWith('W') ? 'Woman' : 'Man'}${sp.length > 1 ? ' (UK)' : ''}</span>${esc(t)}</p>`).join('');
  if (s.p === 4) return `<p><span class="sp">${esc(s.kind || 'Talk')}</span>${esc(s.text)}</p>`;
  return '';
}
const docHTML = d => `<div class="doc"><span class="dh">${esc(d.kind)}</span>${d.title ? `<span class="dt">${esc(d.title)}</span>` : ''}${esc(d.text)}</div>`;
function stem(s, reveal) {
  if (s.p === 1) return `<figure class="pfig"><img class="photo" src="img/${esc(s.img)}" alt="${esc(s.alt)}">${s.src ? `<figcaption><a href="${esc(s.src)}" target="_blank" rel="noopener">照片：Pexels</a></figcaption>` : ''}</figure>`;
  if (s.p === 2) return `<p class="muted small">Mark your answer on your answer sheet.（題目與選項只會念出來，不印在題本上）</p>`;
  if (s.p === 5) return `<p class="qtext">${esc(s.q).replace('-------', '<span class="blank">______</span>')}</p>`;
  if (s.p === 6) return `<div class="doc"><span class="dh">${esc(s.kind)}</span>${s.head ? `<span class="dt">${esc(s.head)}</span>` : ''}${esc(s.text).replace(/\[(\d)\]/g, (m, n) => `<span class="blank">(${n}) ______</span>`)}</div>`;
  if (s.p === 7) return s.docs.map(docHTML).join('');
  return '';
}
/* 一個題組的作答介面。mode: 'practice'（每題立即對答案）或 'mock'（交卷才看）；heard：音檔已播完 */
function setHTML(s, mode, picks, pst, heard) {
  const qs = qsOf(s), listen = s.p <= 4, letterOnly = s.p <= 2;
  const showQ = (q, i) => {
    const pk = picks[q.qid], done = mode === 'practice' && pk !== undefined;
    const opt = (o, j) => { const cls = done ? (j === q.a ? 'right' : j === pk ? 'wrong' : '') : (j === pk ? 'picked' : '');
      return `<button class="opt ${cls}" data-act="pick" data-q="${esc(q.qid)}" data-j="${j}" ${done ? 'disabled' : ''}><span class="k">${L[j]}</span>${letterOnly ? '' : `<span>${esc(o)}</span>`}</button>`; };
    return `<div class="q">${qs.length > 1 || s.p === 6 ? `<div class="qn">${s.p === 6 ? `空格 (${i + 1})` : `Q${i + 1}`}</div>` : ''}${q.q && s.p !== 5 && s.p !== 6 ? `<p class="qtext" style="font-size:16px">${esc(q.q)}</p>` : ''}
      <div class="opts ${letterOnly ? 'letters' + (q.opts.length === 3 ? ' three' : '') : ''}">${q.opts.map(opt).join('')}</div>
      ${done ? `<div class="ex ${pk === q.a ? '' : 'no'}"><b>${pk === q.a ? '答對了！' : `正確答案是 (${L[q.a]})。`}</b> ${esc(q.ex)}</div>` : ''}</div>`;
  };
  const allDone = qs.every(q => picks[q.qid] !== undefined);
  return `${listen ? `<div class="player"><button data-act="play" aria-label="播放音檔">▶</button><div class="st grow" id="pst">${esc(pst || (mode === 'mock' ? '音檔會自動播放一次（正式考試不能重播）' : '按 ▶ 播放，可重聽'))}</div></div>` : ''}
    <div style="margin-top:14px">${stem(s)}</div>
    ${qs.map(showQ).join('')}
    ${listen && mode === 'practice' && allDone && heard ? `<div class="script"><b class="small muted">聽力原文 Transcript</b>${transcript(s)}</div>` : ''}`;
}

/* ---------- 頁面 ---------- */
function home() {
  stopAudio();
  const lq = allQ('L'), rq = allQ('R'), ls = statOf(lq), rs = statOf(rq), wrong = wrongList().length;
  const partCard = p => { const list = SETS.filter(s => s.p == p).flatMap(qsOf), st = statOf(list);
    return `<button class="part" data-act="part" data-p="${p}"><span class="pn">PART ${p}</span><b>${esc(PARTS[p].name.replace(/^Part \d /, ''))}</b><span class="small muted">${esc(PARTS[p].en)}</span>
      <div class="bar"><i style="width:${st.total ? Math.round(st.done / st.total * 100) : 0}%"></i></div><span class="small mono">${st.done}/${st.total} 題${st.done ? `・答對 ${Math.round(st.ok / st.done * 100)}%` : ''}</span></button>`; };
  const last = S.mocks[S.mocks.length - 1];
  app.innerHTML = `<section class="hero"><div class="eyebrow">TOEIC Listening & Reading</div><h1>多益刷題區</h1>
    <p class="lede">新制多益題型的原創練習題。可以分 Part 練習、每題立即看解析，也可以做計時模擬測驗，算出估計分數。答錯的題目會自動收進錯題本。</p>
    <div class="bank"><span>🎧 聽力題庫 <b class="mono">${lq.length}</b> / ${TARGET} 題</span><span>📖 閱讀題庫 <b class="mono">${rq.length}</b> / ${TARGET} 題</span><span class="muted">題庫持續擴充中</span></div></section>
    <section class="sec"><div class="sec-h"><h2>⏱ 模擬測驗</h2>${last ? `<span class="small muted">上次估計：聽力 ${last.Ls}・閱讀 ${last.Rs}・總分 ${last.Ls + last.Rs}</span>` : ''}</div>
      <div class="mock">${TESTS.map(t => { const ln = t.L.flatMap(qsOf).length, rn = t.R.flatMap(qsOf).length;
        return `<button class="part" data-act="mock" data-t="${t.id}"><span class="pn">${esc(t.title)}・一整回</span><b>🎧 聽力 ${ln} 題 ＋ 📖 閱讀 ${rn} 題</b><span class="small muted">約 2 小時：聽力音檔各播一次 → 中場 → 閱讀計時 75 分鐘，最後一起交卷看分數</span></button>`; }).join('')}</div></section>
    <section class="sec"><div class="sec-h"><h2>🎧 聽力練習</h2><span class="small muted mono">${ls.done}/${ls.total} 題${ls.done ? `・答對 ${Math.round(ls.ok / ls.done * 100)}%` : ''}</span></div><div class="parts">${[1, 2, 3, 4].map(partCard).join('')}</div></section>
    <section class="sec"><div class="sec-h"><h2>📖 閱讀練習</h2><span class="small muted mono">${rs.done}/${rs.total} 題${rs.done ? `・答對 ${Math.round(rs.ok / rs.done * 100)}%` : ''}</span></div><div class="parts">${[5, 6, 7].map(partCard).join('')}</div></section>
    <section class="sec"><button class="part" data-act="wrong" style="width:100%"><span class="pn">REVIEW</span><b>📕 錯題本（${wrong} 組）</b><span class="small muted">答錯過的題組再練一次；重新答對就會自動移出。</span></button></section>
    <p class="small muted" style="margin-top:22px">本區題目、對話與文章皆為 English Cat Island 原創，題型比照新制多益；Part 1 照片來自 Pexels（Pexels 授權，可免費商用）；估計分數僅供參考，非 ETS 官方換算。</p>`;
}

/* 練習：一次一個題組 */
let RUN = null;
const newRun = o => ({ i: 0, picks: {}, played: {}, heard: {}, pst: {}, ...o });
function startPractice(list, title) {
  if (!list.length) { toast('這裡還沒有題目'); return; }
  const firstNew = list.findIndex(s => qsOf(s).some(q => !S.ans[q.qid]));
  RUN = newRun({ mode: 'practice', list, i: Math.max(0, firstNew), title });
  go('run');
}
/* 模擬測驗＝一整回：聽力 100 題（音檔各播一次）→ 中場 → 閱讀 100 題（計時 75 分鐘），最後一起交卷 */
function startMock(tid) {
  const t = TESTS.find(x => x.id === tid);
  const list = [...t.L.map(s => ({ ...s, test: tid, sec: 'L' })), ...t.R.map(s => ({ ...s, test: tid, sec: 'R' }))];
  RUN = newRun({ mode: 'mock', tid, list, title: t.title, limit: 75 * 60, firstR: t.L.length });
  if (!t.L.length) RUN.brk = true;
  go('run');
}
/* 直接在點擊當下畫面＋播音（iOS 要求音檔在使用者手勢內開始播放），不等 hashchange */
function go(h) { if (location.hash !== '#' + h) history.pushState(null, '', '#' + h); route(); }
const secOf = s => s.sec || PARTS[s.p].sec;
/* 聽力題要把音檔聽完才能往下（檢討模式除外）；練習還要每題都作答 */
function canNext() {
  const R = RUN, s = R.list[R.i];
  if (s.p <= 4 && !R.review && !R.heard[s.id]) return false;
  return R.mode === 'mock' || qsOf(s).every(q => R.picks[q.qid] !== undefined);
}
function startAudio(s) {
  const R = RUN, id = s.id;
  if (R.mode === 'mock') R.played[id] = 1;
  playSet(s, (k, i, m) => {
    if (RUN !== R || R.list[R.i].id !== id) return;
    if (k === 'done') R.heard[id] = 1;
    if (k === 'blocked' && R.mode === 'mock') delete R.played[id];
    R.pst[id] = k === 'done' ? (R.mode === 'mock' ? '播放完畢，請作答' : '播放完畢，可按 ▶ 重聽')
      : k === 'blocked' ? '請按 ▶ 開始播放' : `播放中…（${i}/${m}）　選好答案也會播到完`;
    const el = $('#pst'); if (el) el.textContent = R.pst[id];
    if (k === 'done') paintKeep();   // 解鎖「下一組」、練習模式顯示原文
  });
}
let TICK = 0;
/* 只重畫畫面，不動音檔（作答時用，音檔繼續播） */
function paint() {
  const R = RUN;
  if (R.brk) {
    const t = TESTS.find(x => x.id === R.tid), rn = t.R.flatMap(qsOf).length;
    app.innerHTML = `<section class="hero"><div class="eyebrow">${esc(R.title)}・中場</div><h1>聽力部分結束</h1>
      <p class="lede">接下來是閱讀部分：${rn} 題，限時 75 分鐘。按下開始就計時，可以前後翻頁；時間到會自動交卷。</p></section>
      <div class="nav"><button class="btn primary" data-act="startR">開始閱讀 ›</button></div>`;
    return;
  }
  const s = R.list[R.i], sec = secOf(s), mock = R.mode === 'mock';
  const pool = mock ? R.list.filter(x => x.sec === sec) : R.list, k = pool.indexOf(s);
  const qsDone = pool.slice(0, k).reduce((a, x) => a + qsOf(x).length, 0), total = pool.reduce((a, x) => a + qsOf(x).length, 0);
  const timed = mock && sec === 'R', last = R.i + 1 >= R.list.length;
  const ok = canNext(), wait = s.p <= 4 && !R.review && !R.heard[s.id];
  app.innerHTML = `<div class="qbar"><button class="btn" data-act="quit" style="min-height:38px;padding:6px 12px">✕</button>
      <span class="chip">${mock ? (sec === 'L' ? '聽力・' : '閱讀・') : ''}${esc(PARTS[s.p].name)}</span><div class="bar"><i style="width:${Math.round(qsDone / total * 100)}%"></i></div>
      <span class="small mono">${qsDone + 1}–${qsDone + qsOf(s).length} / ${total}</span>${timed ? '<span class="timer" id="timer"></span>' : ''}</div>
    <p class="small muted">${esc(R.title)}・${esc(PARTS[s.p].tip)}</p>
    <article class="card" style="margin-top:10px">${setHTML(s, R.mode, R.picks, R.pst[s.id], R.review || R.heard[s.id])}</article>
    <div class="nav">${timed && R.i > R.firstR ? '<button class="btn" data-act="prev">‹ 上一組</button>' : ''}
      ${!last ? `<button class="btn primary" data-act="next" ${ok ? '' : 'disabled'}>${wait ? '音檔播完才能往下' : '下一組 ›'}</button>`
        : `<button class="btn terra" data-act="finish" ${ok ? '' : 'disabled'}>${mock ? '交卷，看成績' : '完成這一回'}</button>`}</div>`;
  if (timed) tickNow();
}
function paintKeep() { const y = window.scrollY; paint(); window.scrollTo(0, y); }
function tickNow() {
  if (!RUN || !RUN.rStart) return clearInterval(TICK);
  const R = RUN, left = R.limit - Math.floor((Date.now() - R.rStart) / 1000), t = $('#timer');
  if (left <= 0) { clearInterval(TICK); toast('時間到！自動交卷'); return finish(); }
  if (t) t.textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}
/* 換題組：停掉上一組的音檔，畫新畫面，聽力題自動播放 */
function runView() {
  if (!RUN) { location.hash = '#home'; return; }
  stopAudio();
  const R = RUN;
  paint();
  if (!R.brk) {
    const s = R.list[R.i];
    if (s.p <= 4) {
      if (R.mode === 'mock' && R.played[s.id]) { if (!R.heard[s.id]) R.heard[s.id] = 1; }
      else if (!R.review) startAudio(s);
    }
  }
  window.scrollTo(0, 0);
}
function pick(qid, j) {
  const R = RUN, s = R.list[R.i], q = qsOf(s).find(x => x.qid === qid); if (!q) return;
  if (R.mode === 'practice' && R.picks[qid] !== undefined) return;
  R.picks[qid] = j;
  if (R.mode === 'practice') record(qid, j, j === q.a);
  paintKeep();   // 不呼叫 runView：音檔要繼續播完
}
function scale(sec, raw) {   // 粗略換算（非官方）
  const pts = sec === 'L' ? [[0, 5], [25, 110], [50, 260], [75, 390], [90, 465], [96, 495], [100, 495]] : [[0, 5], [25, 85], [50, 215], [75, 345], [90, 440], [97, 495], [100, 495]];
  for (let i = 1; i < pts.length; i++) if (raw <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return Math.round((y0 + (y1 - y0) * (raw - x0) / (x1 - x0)) / 5) * 5; }
  return 495;
}
function finish() {
  const R = RUN; clearInterval(TICK); stopAudio();
  if (R.mode === 'practice') { RUN = null; toast('這一回練習完成！'); go('home'); return; }
  const byPart = {}, res = {};
  ['L', 'R'].forEach(sec => {
    const qs = R.list.filter(s => s.sec === sec).flatMap(qsOf); let ok = 0;
    qs.forEach(q => { const pk = R.picks[q.qid], good = pk === q.a; if (pk !== undefined) record(q.qid, pk, good); if (good) ok++; });
    res[sec] = { ok, n: qs.length, sc: qs.length ? scale(sec, Math.round(ok / qs.length * 100)) : 0 };
  });
  R.list.forEach(s => qsOf(s).forEach(q => { const b = byPart[s.p] = byPart[s.p] || [0, 0]; b[1]++; if (R.picks[q.qid] === q.a) b[0]++; }));
  S.mocks.push({ at: Date.now(), t: R.tid, Ls: res.L.sc, Rs: res.R.sc, Lraw: res.L.ok, Rraw: res.R.ok }); save();
  R.result = { res, byPart }; go('result');
}
function resultView() {
  const R = RUN; if (!R || !R.result) { location.hash = '#home'; return; }
  const { res, byPart } = R.result, ok = res.L.ok + res.R.ok, n = res.L.n + res.R.n;
  const box = (lab, v, sub) => `<div class="grow"><div class="small muted">${lab}</div><div class="score mono">${v}</div><div class="small muted">${sub}</div></div>`;
  app.innerHTML = `<section class="hero"><div class="eyebrow">${esc(R.title)}</div><h1>答對 ${ok} / ${n} 題</h1></section>
    <article class="card stack"><div class="row">${box('估計總分', res.L.sc + res.R.sc, '滿分 990')}${box('聽力', res.L.sc, `答對 ${res.L.ok}/${res.L.n}`)}${box('閱讀', res.R.sc, `答對 ${res.R.ok}/${res.R.n}`)}</div>
      ${Object.entries(byPart).map(([p, [a, b]]) => `<div class="prow"><span>Part ${p}</span><div class="bar"><i style="width:${Math.round(a / b * 100)}%"></i></div><b>${a}/${b}</b></div>`).join('')}
      <p class="small muted">估計分數依答對率粗略換算，僅供參考，非 ETS 官方換算。</p></article>
    <div class="nav"><button class="btn primary" data-act="review">看詳解（逐題檢討）</button><a class="btn" href="#home">回首頁</a></div>`;
}
function reviewMock() { const R = RUN; RUN = newRun({ mode: 'practice', review: true, list: R.list, title: R.title + '・檢討', picks: { ...R.picks } }); go('run'); }

/* ---------- 路由與互動 ---------- */
function route() {
  const h = location.hash.slice(1) || 'home';
  if (h === 'run') return runView();
  if (h === 'result') return resultView();
  RUN = h === 'home' ? null : RUN; clearInterval(TICK); home();
}
window.addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act;
  if (a === 'part') { const p = +el.dataset.p; return startPractice(SETS.filter(s => s.p === p), PARTS[p].name); }
  if (a === 'mock') return startMock(el.dataset.t);
  if (a === 'wrong') return startPractice(wrongList(), '錯題本');
  if (a === 'pick') return pick(el.dataset.q, +el.dataset.j);
  if (a === 'play') { const s = RUN.list[RUN.i]; if (RUN.mode === 'mock' && RUN.played[s.id]) return toast('模擬測驗的音檔只播一次'); return startAudio(s); }
  if (a === 'next') {
    if (!canNext()) return;
    RUN.i++;
    if (RUN.mode === 'mock' && RUN.i === RUN.firstR && !RUN.rStart) { stopAudio(); RUN.brk = true; paint(); return window.scrollTo(0, 0); }
    return runView();
  }
  if (a === 'startR') { RUN.brk = false; RUN.rStart = Date.now(); clearInterval(TICK); TICK = setInterval(tickNow, 1000); return runView(); }
  if (a === 'prev') { RUN.i--; return runView(); }
  if (a === 'finish') { if (RUN.mode === 'mock') { const left = RUN.list.flatMap(qsOf).filter(q => RUN.picks[q.qid] === undefined).length; if (left && !confirm(`還有 ${left} 題沒作答，確定要交卷嗎？`)) return; } return finish(); }
  if (a === 'review') return reviewMock();
  if (a === 'quit') { if (!RUN || RUN.mode !== 'mock' || confirm('確定要離開模擬測驗嗎？這次的作答不會保留。')) { clearInterval(TICK); RUN = null; go('home'); } }
});
(async function boot() {
  loadS();
  await cloudInit();
  $('#acct').innerHTML = CLOUD.user ? `☁️ 已同步到你的帳號` : `未登入：進度只存在這台裝置・<a href="../#/home">登入</a>`;
  route();
})();
