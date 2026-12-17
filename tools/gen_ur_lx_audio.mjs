#!/usr/bin/env node
/*
  gen_ur_lx_audio.mjs — render natural Kokoro voice for the two reading/listening
  surfaces that were still using the browser's built-in speechSynthesis:

    1. 題組閱讀 Unit Reading「🔊 朗讀全文」  (UNIT_READS in index.html)
         → one mp3 per unit:  audio/ur/<uid>.mp3
    2. 會考聽力模擬 Listening Exam           (LX_DATA p1/p2/p3 in index.html)
         → part 1/2 single sentence:  audio/lx/p1-<i>.mp3 , p2-<i>.mp3
         → part 3 dialogue, one clip per line (two voices so學生分得出誰在說話),
           plus the spoken question:  audio/lx/p3-<i>-<j>.mp3 , p3-<i>-q.mp3

  Filenames are deterministic from the data index, so index.html needs no manifest:
  the player just builds the path and falls back to browser TTS on any load error.

  Prereq: start Kokoro once in another terminal —
    cd ~/github/Kokoro-FastAPI && ./start-gpu_mac.sh
  Then:
    node tools/gen_ur_lx_audio.mjs            # only new / changed clips
    node tools/gen_ur_lx_audio.mjs --force    # re-render everything

  Config via env: KOKORO_URL (default http://localhost:8880).
*/
import fs from "fs";
import path from "path";
import crypto from "crypto";

const ROOT   = process.cwd();
const HTML   = path.join(ROOT, "index.html");
const KOKORO = (process.env.KOKORO_URL || "http://localhost:8880").replace(/\/$/, "");
const FORCE  = process.argv.includes("--force");

// voices: female default (matches rest of site) + a clear male for the 2nd speaker
const V_F   = "af_heart";    // 女聲（全站預設）
const V_M   = "am_michael";  // 男聲（對話另一位說話者）
const V_NAR = "af_sarah";    // 旁白（唸出聽力題目）
const SPEED = 0.9;

function objLiteral(src, marker) {
  const m = src.indexOf(marker);
  if (m < 0) throw new Error("marker not found: " + marker);
  const start = src.indexOf("{", m);
  let depth = 0, inStr = false, q = "", esc = false;
  for (let j = start; j < src.length; j++) {
    const c = src[j];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === q) inStr = false;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") { inStr = true; q = c; }
    else if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth === 0) return src.slice(start, j + 1); }
  }
  throw new Error("object end not found for " + marker);
}

async function synth(text, voice, speed) {
  const res = await fetch(KOKORO + "/v1/audio/speech", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "kokoro", voice, input: text, response_format: "mp3", speed }),
  });
  if (!res.ok) throw new Error("Kokoro " + res.status + ": " + (await res.text()).slice(0, 200));
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 800) throw new Error("suspiciously small audio (" + buf.length + " bytes)");
  return buf;
}

async function main() {
  try {
    const h = await fetch(KOKORO + "/health");
    if (!h.ok) throw new Error("status " + h.status);
  } catch (e) {
    console.error(`\n✗ Cannot reach Kokoro at ${KOKORO}. Start it first:\n  cd ~/github/Kokoro-FastAPI && ./start-gpu_mac.sh\n`);
    process.exit(1);
  }

  const html = fs.readFileSync(HTML, "utf8");
  const UNIT_READS = eval("(" + objLiteral(html, "const UNIT_READS = {") + ")");
  const LX_DATA    = eval("(" + objLiteral(html, "const LX_DATA = {") + ")");

  const URDIR = path.join(ROOT, "audio", "ur");
  const LXDIR = path.join(ROOT, "audio", "lx");
  fs.mkdirSync(URDIR, { recursive: true });
  fs.mkdirSync(LXDIR, { recursive: true });
  const HASHES = path.join(ROOT, "audio", ".ur_lx_hashes.json");
  const hashes = fs.existsSync(HASHES) ? JSON.parse(fs.readFileSync(HASHES, "utf8")) : {};

  let made = 0, skipped = 0;
  const jobs = [];   // {abs, text, voice, speed, key}

  // ---- 1. Unit Reading 朗讀全文 ----
  for (const uid of Object.keys(UNIT_READS)) {
    const u = UNIT_READS[uid];
    const speakable = u.fmt === "chat" ? u.chat.map(m => m[1]).join(" ")
      : u.fmt === "menu" ? u.menu.head + ". " + u.menu.foot.join(" ")
      : u.text.join(" ");
    const text = String(speakable).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
    jobs.push({ abs: path.join(URDIR, uid + ".mp3"), text, voice: V_F, speed: SPEED, key: "ur:" + uid });
  }

  // ---- 2. Listening Exam ----
  (LX_DATA.p1 || []).forEach((it, i) => {
    jobs.push({ abs: path.join(LXDIR, `p1-${i}.mp3`), text: it.audio, voice: V_F, speed: SPEED, key: `lx:p1-${i}` });
  });
  (LX_DATA.p2 || []).forEach((it, i) => {
    jobs.push({ abs: path.join(LXDIR, `p2-${i}.mp3`), text: it.audio, voice: V_F, speed: SPEED, key: `lx:p2-${i}` });
  });
  (LX_DATA.p3 || []).forEach((it, i) => {
    (it.seq || []).forEach((line, j) => {
      jobs.push({ abs: path.join(LXDIR, `p3-${i}-${j}.mp3`), text: line.t, voice: line.v === 1 ? V_F : V_M, speed: SPEED, key: `lx:p3-${i}-${j}` });
    });
    if (it.q) {
      jobs.push({ abs: path.join(LXDIR, `p3-${i}-q.mp3`), text: "Question. " + it.q, voice: V_NAR, speed: SPEED, key: `lx:p3-${i}-q` });
    }
  });

  for (const job of jobs) {
    const sig = crypto.createHash("sha256").update(job.voice + "|" + job.speed + "|" + job.text).digest("hex");
    if (!FORCE && hashes[job.key] === sig && fs.existsSync(job.abs)) { skipped++; continue; }
    process.stdout.write(`♪ ${job.key} (${job.text.length} chars, ${job.voice}) … `);
    const buf = await synth(job.text, job.voice, job.speed);
    fs.writeFileSync(job.abs, buf);
    hashes[job.key] = sig;
    made++;
    console.log(`${(buf.length / 1024).toFixed(0)} KB`);
  }

  fs.writeFileSync(HASHES, JSON.stringify(hashes, null, 0));
  console.log(`\n✓ Done. Synthesised ${made}, reused ${skipped}. (${jobs.length} clips total)`);
  console.log("  Files: audio/ur/*.mp3 , audio/lx/*.mp3");
}

main().catch((e) => { console.error("\n✗ " + e.message); process.exit(1); });
