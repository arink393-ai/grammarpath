#!/usr/bin/env node
/*
  gen_review_audio.mjs — 每月複習卷「聽力測驗」的 Kokoro 語音。
  每一句存成一個 MP3：audio/review/<YYYY-MM>/<題號>-<句>.mp3（例：L5-2.mp3）；
  第二部分的題目問題是最後一句（"Question: …"，旁白聲音）。網頁會依序播放、句間停頓。

  用法（先啟動 Kokoro：~/github/Kokoro-FastAPI/start-gpu_mac.sh）：
    node tools/gen_review_audio.mjs            # 只補缺的或文字改過的
    node tools/gen_review_audio.mjs 2026-12    # 只做某個月
    node tools/gen_review_audio.mjs --force    # 全部重做
  聲音：W＝af_heart（女）、M＝am_michael（男）、問題旁白 N＝bm_george。
  題號 L1、L2… 的編法要和 index.html 的 mrIndex 一致（聽力各部分連續編號）。
*/
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const KOKORO = (process.env.KOKORO_URL || "http://localhost:8880").replace(/\/$/, "");
const VOICES = { W: "af_heart", M: "am_michael", N: "bm_george" };
const SPEED = 0.95;
const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const ONLY = args.find(a => /^\d{4}-\d{2}$/.test(a));
const MANIFEST = path.join(ROOT, "audio/review/manifest.json");

async function synth(text, voice) {
  const res = await fetch(KOKORO + "/v1/audio/speech", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "kokoro", voice, input: text, response_format: "mp3", speed: SPEED }),
  });
  if (!res.ok) throw new Error(`Kokoro ${res.status}: ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
let made = 0, kept = 0;
for (const f of fs.readdirSync(path.join(ROOT, "reviews")).filter(f => /^\d{4}-\d{2}\.json$/.test(f)).sort()) {
  const m = f.slice(0, 7);
  if (ONLY && m !== ONLY) continue;
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, "reviews", f), "utf8"));
  const sec = d.sections.find(s => s.type === "listen");
  if (!sec) continue;
  let k = 0;
  for (const pt of sec.parts) for (const it of pt.items) {
    const n = "L" + (++k);
    const lines = it.say.map(([w, t]) => [VOICES[w] || VOICES.W, t]);
    if (it.q) lines.push([VOICES.N, "Question: " + it.q]);
    for (let i = 0; i < lines.length; i++) {
      const [voice, text] = lines[i];
      const rel = `audio/review/${m}/${n}-${i + 1}.mp3`, abs = path.join(ROOT, rel);
      const sig = crypto.createHash("sha256").update(voice + "|" + SPEED + "|" + text).digest("hex").slice(0, 16);
      if (!FORCE && manifest[rel] === sig && fs.existsSync(abs)) { kept++; continue; }
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      process.stdout.write(`♪ ${rel} … `);
      fs.writeFileSync(abs, await synth(text, voice));
      manifest[rel] = sig; made++;
      console.log("ok");
    }
  }
}
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + "\n");
console.log(`done: ${made} made, ${kept} unchanged`);
