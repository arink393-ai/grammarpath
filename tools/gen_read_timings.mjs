#!/usr/bin/env node
/*
  gen_read_timings.mjs — build per-sentence time ranges for every weekly reading,
  so 跟讀逐句練習 (raSay) can play ONE sentence by seeking inside the existing
  whole-passage Kokoro mp3 (audio/<id>-<lvl>.mp3) instead of shipping ~6,000
  separate per-sentence clips. Almost no added repo size: only ra-timing.json.

  How it works:
    - the whole-passage mp3 already exists (tools/gen_audio.mjs, RD_AUDIO).
    - here we re-synthesise the SAME text (title + body, same voice af_heart and
      same per-level speed) through Kokoro's /dev/captioned_speech endpoint, which
      returns word-level {word,start_time,end_time}. We throw the audio away and
      keep only the timings. A fresh render has the same DURATION as the stored
      mp3 (verified ~0.1s over 2min), so the times line up with the stored audio.
    - we align Kokoro's word stream to raSentences(lv) by cumulative alnum char
      offset (robust to tokenisation / spoken-out numbers), and emit [start,end]
      seconds per sentence.

  Output: ra-timing.json  = { "<id>": { a:[[s,e],...], b:[...], c:[...] }, ... }
  (sentence index matches raSentences(lv) in index.html; null entry => that
   sentence falls back to browser TTS.)

  Prereq: Kokoro running (cd ~/github/Kokoro-FastAPI && ./start-gpu_mac.sh).
    node tools/gen_read_timings.mjs             # only new / changed passages
    node tools/gen_read_timings.mjs --force     # recompute everything
    node tools/gen_read_timings.mjs --ids=a,b   # only these reading ids
*/
import fs from "fs";
import path from "path";
import crypto from "crypto";

const ROOT   = process.cwd();
const KOKORO = (process.env.KOKORO_URL || "http://localhost:8880").replace(/\/$/, "");
const VOICE  = process.env.VOICE || "af_heart";
const SPEED  = { a: 0.82, b: 0.90, c: 0.96 };
const LEVELS = ["a", "b", "c"];
const FORCE  = process.argv.includes("--force");
const ONLY_IDS = ((process.argv.find(a => a.startsWith("--ids=")) || "").slice(6) || "").split(",").filter(Boolean);

const OUT    = path.join(ROOT, "ra-timing.json");
const HASHES = path.join(ROOT, "audio", ".ra_timing_hashes.json");

// MUST match raSentences() in index.html exactly (sentence index alignment).
function raSentences(lv) {
  const out = [];
  (lv.text || []).forEach(p => {
    const parts = String(p).match(/[^.!?]+(?:[.!?]+["”’)]*)?/g) || [String(p)];
    parts.forEach(s => { s = s.trim(); if (!s) return; if (out.length && s.length < 4) out[out.length - 1] += " " + s; else out.push(s); });
  });
  return out;
}

const clean = s => String(s == null ? "" : s).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const norm  = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "");

async function captioned(text, speed) {
  const r = await fetch(KOKORO + "/dev/captioned_speech", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "kokoro", voice: VOICE, input: text, response_format: "mp3", speed, return_timestamps: true }),
  });
  if (!r.ok) throw new Error("Kokoro " + r.status + ": " + (await r.text()).slice(0, 160));
  const txt = await r.text();
  const ts = [];
  for (const line of txt.split("\n")) {
    const l = line.trim(); if (!l) continue;
    let j; try { j = JSON.parse(l); } catch (e) { continue; }
    if (Array.isArray(j.timestamps)) for (const w of j.timestamps) ts.push(w);
  }
  return ts;
}

/* Align Kokoro word stream to the sentence list and return [start,end] per sentence.
   Needleman-Wunsch global alignment of the two word sequences (text vs spoken),
   robust to 1-to-many expansions (numbers -> several words, hyphenated splits,
   etc.) that a greedy two-pointer desyncs on. Each spoken word is attributed to a
   sentence (diagonal => the text word it aligns to; insertion => the preceding
   text word's sentence); a sentence's range is the span of its spoken words. */
function sentenceTimes(title, sentences, words) {
  const tw = [];
  clean(title).split(/\s+/).filter(Boolean).forEach(w => { const n = norm(w); if (n) tw.push({ n, seg: -1 }); });
  sentences.forEach((s, i) => clean(s).split(/\s+/).filter(Boolean).forEach(w => { const n = norm(w); if (n) tw.push({ n, seg: i }); }));
  const kw = words.map(w => ({ n: norm(w.word), s: w.start_time, e: w.end_time })).filter(w => w.n);
  const n = tw.length, m = kw.length;
  const seg = sentences.map(() => ({ s: Infinity, e: -Infinity, has: false }));
  if (!n || !m) return seg.map(() => null);

  const GAP = -1, MIS = -1, MAT = 2;
  const W = m + 1;
  let prev = new Float64Array(W), cur = new Float64Array(W);
  const tb = new Uint8Array((n + 1) * W);          // 0=diag 1=up(delete text) 2=left(insert spoken)
  for (let j = 0; j <= m; j++) { prev[j] = j * GAP; tb[j] = 2; }
  for (let i = 1; i <= n; i++) {
    cur[0] = i * GAP; tb[i * W] = 1;
    const ni = tw[i - 1].n;
    for (let j = 1; j <= m; j++) {
      const d = prev[j - 1] + (ni === kw[j - 1].n ? MAT : MIS);
      const up = prev[j] + GAP, left = cur[j - 1] + GAP;
      let best = d, t = 0;
      if (up > best) { best = up; t = 1; }
      if (left > best) { best = left; t = 2; }
      cur[j] = best; tb[i * W + j] = t;
    }
    const tmp = prev; prev = cur; cur = tmp;
  }
  const put = (g, k) => { if (g < 0 || g >= seg.length) return; const S = seg[g]; if (k.s < S.s) S.s = k.s; if (k.e > S.e) S.e = k.e; S.has = true; };
  let i = n, j = m;
  while (i > 0 || j > 0) {
    const t = (i > 0 && j > 0) ? tb[i * W + j] : (i > 0 ? 1 : 2);
    if (t === 0) { put(tw[i - 1].seg, kw[j - 1]); i--; j--; }
    else if (t === 1) { i--; }
    else { const g = i > 0 ? tw[i - 1].seg : (tw[0] ? tw[0].seg : -1); put(g, kw[j - 1]); j--; }
  }
  return seg.map(t => t.has
    ? [Math.max(0, Math.round((t.s - 0.06) * 100) / 100), Math.round((t.e + 0.08) * 100) / 100]
    : null);
}

async function main() {
  try { const h = await fetch(KOKORO + "/health"); if (!h.ok) throw 0; }
  catch (e) { console.error(`\n✗ Cannot reach Kokoro at ${KOKORO}. Start it first:\n  cd ~/github/Kokoro-FastAPI && ./start-gpu_mac.sh\n`); process.exit(1); }

  const RDIR = path.join(ROOT, "readings");
  const readings = fs.readdirSync(RDIR).filter(f => /^\d{4}-\d{2}\.json$/.test(f)).sort()
    .flatMap(f => JSON.parse(fs.readFileSync(path.join(RDIR, f), "utf8")));

  const timing = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
  const hashes = fs.existsSync(HASHES) ? JSON.parse(fs.readFileSync(HASHES, "utf8")) : {};

  let made = 0, skipped = 0, emptySent = 0;
  for (const r of readings) {
    if (ONLY_IDS.length && !ONLY_IDS.includes(r.id)) continue;
    for (const lvl of LEVELS) {
      const lv = r.levels && r.levels[lvl]; if (!lv) continue;
      const sentences = raSentences(lv);
      const synthText = clean(lv.title + ". " + lv.text.join(" "));
      const key = `${r.id}|${lvl}`;
      const sig = crypto.createHash("sha256").update(VOICE + "|" + SPEED[lvl] + "|" + synthText).digest("hex");
      if (!FORCE && hashes[key] === sig && timing[r.id] && timing[r.id][lvl]) { skipped++; continue; }

      process.stdout.write(`♪ ${key} (${sentences.length} sents) … `);
      const words = await captioned(synthText, SPEED[lvl]);
      const times = sentenceTimes(lv.title, sentences, words);
      const nNull = times.filter(t => !t).length; emptySent += nNull;
      timing[r.id] = timing[r.id] || {};
      timing[r.id][lvl] = times;
      hashes[key] = sig;
      made++;
      console.log(`${words.length} words, ${times.length} ranges${nNull ? `, ${nNull} null` : ""}`);
      // periodic flush so a long run is resumable
      if (made % 20 === 0) { fs.writeFileSync(OUT, JSON.stringify(timing)); fs.writeFileSync(HASHES, JSON.stringify(hashes)); }
    }
  }
  fs.writeFileSync(OUT, JSON.stringify(timing));
  fs.writeFileSync(HASHES, JSON.stringify(hashes));
  console.log(`\n✓ Done. Computed ${made}, reused ${skipped}. (${emptySent} sentences had no words → TTS fallback)`);
  console.log(`  Output: ra-timing.json (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
}

main().catch(e => { console.error("\n✗ " + e.message); process.exit(1); });
