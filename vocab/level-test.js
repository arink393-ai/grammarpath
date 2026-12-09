/* 每日單字「程度測驗」：從國中七年級一路測到 GRE，推薦適合的單字書
   題庫：data/placement.js（python3 tools/build_exam_books.py 產生，每級 30 個候選字）
   每級抽 4 題「看英文選中文」，有「不認識」可以按（不用亂猜）；連續兩級答對 ≤1 題就提早結束。
   用到 app.js 的全域：app、esc、speak、toast、LS、settings、saveSettings、go、VOCAB_CATALOG。 */
(function () {
  'use strict';
  const PER = 4, PASS = 0.75;
  const BANDS = [ // id, 短名, 書的字數（估算字彙量用）
    ['jh7', '國中七年級', 539], ['jh8', '國中八年級', 548], ['jh9', '國中九年級', 793],
    ['gsat3', '學測 L3', 992], ['gsat4', '學測 L4', 985], ['gsat5', '學測 L5', 999], ['gsat6', '學測 L6', 986], ['gre', 'GRE', 273]];
  const EXAM_FOR = { 0: [], 1: [], 2: ['gept-int'], 3: ['gept-int', 'cambridge'], 4: ['cambridge', 'toeic'], 5: ['toeic', 'ielts'], 6: ['ielts', 'toefl'], 7: ['gre'] };
  const WHY = {
    'gept-int': '全民英檢中級的常考字，和你現在的程度差不多，可以順便準備檢定。',
    cambridge: '劍橋 PET／FCE 常考的情緒字與片語動詞，口說寫作很好用。',
    toeic: '多益的職場與商務用字，未來工作、出差都用得到。',
    ielts: '雅思寫作口說常見議題的用字，適合準備出國。',
    toefl: '托福學術閱讀常見的科學與歷史用字。',
    gre: '研究所程度的高階字，給已經掌握學測 6 級的你挑戰。'
  };
  let T = null, loading = null;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const title = id => (VOCAB_CATALOG.find(b => b.id === id) || {}).title || id;
  const store = { get: () => { try { return LS.get('vr:level', null); } catch (e) { return null; } }, set: v => { try { LS.set('vr:level', v); } catch (e) {} } };

  function load() {
    if (window.VR_PLACEMENT) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'data/placement.js?v=1'; s.onload = ok; s.onerror = () => { s.remove(); loading = null; no(new Error('placement')); }; document.head.appendChild(s); });
    return loading;
  }
  function makeBand(k) {
    const band = window.VR_PLACEMENT[k], pool = band.words;
    return shuffle(pool.slice()).slice(0, PER).map(([w, pos, zh]) => {
      const others = shuffle(pool.filter(x => x[2] !== zh && x[0] !== w)).filter((x, i, a) => a.findIndex(y => y[2] === x[2]) === i).slice(0, 3);
      return { w, pos, zh, opts: shuffle([[pos, zh, true], ...others.map(x => [x[1], x[2], false])]) };
    });
  }

  /* ---------- 畫面 ---------- */
  function render() {
    if (!window.VR_PLACEMENT) {
      app.innerHTML = '<p role="status">正在載入程度測驗…</p>';
      load().then(render).catch(() => { app.innerHTML = '<p role="alert">程度測驗需要連線下載題庫，請連線後再試。</p><a class="btn" href="#me">回設定</a>'; });
      return;
    }
    if (!T) return intro();
    if (T.done) return result();
    question();
  }
  function intro() {
    const last = store.get();
    app.innerHTML = `<div class="fade">
      <h1>🧭 單字程度測驗</h1>
      <p class="sub">約 3 分鐘。從國中七年級的字一路測到 GRE，看看你認識多少字，再推薦最適合你的單字書。</p>
      <div class="card" style="margin-top:16px">
        <ul class="lv-rules">
          <li>每一級出 ${PER} 題：看英文，選中文意思。</li>
          <li><b>不認識就按「不認識」</b>，不要亂猜，推薦才會準。</li>
          <li>題目會越來越難；太難時會自動提早結束。</li>
        </ul>
        <button class="btn primary block" data-lv="start">開始測驗 🐾</button>
      </div>
      ${last ? `<p class="small muted center" style="margin-top:14px">上次（${esc(last.date)}）的建議：<b>${esc(title(last.rec))}</b>，估計認識約 ${last.est.toLocaleString()} 字</p>` : ''}
    </div>`;
  }
  function question() {
    const q = T.items[T.i], n = T.answered.length + 1, maxN = BANDS.length * PER;
    app.innerHTML = `<div class="progress"><button class="iconbtn" data-lv="quit" aria-label="離開測驗">✕</button>
        <div class="bar"><i style="width:${Math.min(100, (n - 1) / maxN * 100).toFixed(1)}%"></i></div>
        <span class="small muted">${esc(BANDS[T.band][1])}</span></div>
      <div class="card fade" style="padding:24px 20px">
        <div class="row"><div class="grow"><div class="word">${esc(q.w)}</div></div><button class="speak" data-lv="say" aria-label="念 ${esc(q.w)}">🔊</button></div>
        <div class="opts">${q.opts.map((o, k) => `<button class="btn opt" data-lv="pick" data-k="${k}">${esc((o[0] ? o[0] + ' ' : '') + o[1])}</button>`).join('')}
          <button class="btn ghost opt lv-dunno" data-lv="pick" data-k="-1">🤔 不認識這個字</button></div>
      </div>`;
  }
  function next() {
    T.i++;
    if (T.i < T.items.length) return question();
    const right = T.answered.filter(a => a.band === T.band && a.ok).length;
    T.score[T.band] = right / PER;
    const lowNow = right <= 1, lowPrev = T.band > 0 && T.score[T.band - 1] <= 0.25;
    if (T.band === BANDS.length - 1 || (lowNow && lowPrev)) return finish();
    T.band++; T.items = makeBand(T.band); T.i = 0; question();
  }
  function finish() {
    T.tested = Object.keys(T.score).map(Number);
    for (let k = 0; k < BANDS.length; k++) if (T.score[k] === undefined) T.score[k] = 0;
    let rec = BANDS.findIndex((b, k) => k < 7 && T.score[k] < PASS);
    if (rec < 0) rec = 7;
    const est = Math.round(BANDS.slice(0, 7).reduce((s, b, k) => s + b[2] * T.score[k], 0) / 10) * 10;
    T.done = true; T.rec = rec; T.est = est;
    const d = new Date();
    store.set({ date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`, rec: BANDS[rec][0], est, exam: EXAM_FOR[rec] });
    result();
  }
  function result() {
    const rec = T.rec, recId = BANDS[rec][0], exams = EXAM_FOR[rec];
    const lvl = rec <= 1 ? '國中基礎' : rec === 2 ? '國中進階' : rec <= 4 ? '高中' : rec <= 6 ? '高中進階' : '高階';
    const using = id => settings.bookId === id;
    const bookBtn = id => using(id) ? '<span class="tag">使用中</span>' : `<button class="btn primary sm" data-lv="use" data-id="${esc(id)}">用這本</button>`;
    app.innerHTML = `<div class="fade">
      <h1>你的程度：${lvl} 🎉</h1>
      <p class="sub">估計你認識約 <b>${T.est.toLocaleString()}</b> 個字（國中＋高中共約 5,800 字）</p>
      <div class="card lv-chart" style="margin-top:16px" aria-label="各級答對率">
        ${BANDS.map((b, k) => `<div class="lv-row${k === rec ? ' on' : ''}"><span>${esc(b[1])}</span><div class="bar"><i class="m" style="width:${Math.round(T.score[k] * 100)}%"></i></div><b>${T.tested.includes(k) ? Math.round(T.score[k] * PER) + '/' + PER : '—'}</b></div>`).join('')}
        <p class="small muted" style="margin:10px 0 0">每一級答對 3 題以上算「大致掌握」；「—」是太難而提早結束、沒有測的級別。</p>
      </div>
      <h2>推薦你從這本開始</h2>
      <div class="card bookitem on"><div class="grow"><b>${esc(title(recId))}</b>
        <div class="small muted">${rec === 7 ? '學測 6 級的字你幾乎都認識了，來挑戰 GRE 吧！' : `這一級的字你還沒完全掌握，從這裡背起最有效率。`}</div></div>${bookBtn(recId)}</div>
      ${exams.filter(x => x !== recId).length ? `<h2>想準備檢定，也可以試試</h2><div class="booklist">${exams.filter(x => x !== recId).map(id => `<div class="card bookitem"><div class="grow"><b>${esc(title(id))}</b><div class="small muted">${esc(WHY[id] || '')}</div></div>${bookBtn(id)}</div>`).join('')}</div>` : `<p class="small muted" style="margin-top:14px">先把國中的字背熟，之後再挑檢定考試的單字書會更輕鬆。</p>`}
      <div class="row wrap" style="margin-top:18px"><button class="btn" data-lv="again">重新測驗</button><a class="btn ghost" href="#me">看全部單字書</a></div>
    </div>`;
  }

  /* ---------- 互動 ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-lv]'); if (!el || !location.hash.startsWith('#level')) return;
    const a = el.dataset.lv;
    if (a === 'start' || a === 'again') { T = { band: 0, i: 0, items: makeBand(0), answered: [], score: {}, busy: false }; return question(); }
    if (a === 'quit') { if (!T.answered.length || confirm('確定要離開程度測驗嗎？')) { T = null; go('me'); } return; }
    if (a === 'say') return speak(T.items[T.i].w);
    if (a === 'use') { settings.bookId = el.dataset.id; saveSettings(); toast('已切換到《' + title(el.dataset.id) + '》'); T = null; return go('home'); }
    if (a === 'pick' && T && !T.busy) {
      T.busy = true;
      const q = T.items[T.i], k = +el.dataset.k, ok = k >= 0 && q.opts[k][2];
      T.answered.push({ band: T.band, ok });
      document.querySelectorAll('.opt').forEach((b, j) => { if (j < q.opts.length && q.opts[j][2]) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); b.disabled = true; });
      if (k < 0) el.classList.add('wrong');
      setTimeout(() => { if (!T || !location.hash.startsWith('#level')) return; T.busy = false; next(); }, ok ? 650 : 1300);
    }
  });

  window.VR_LEVEL = { render, last: () => store.get(), title, reset: () => { T = null; } };
})();
