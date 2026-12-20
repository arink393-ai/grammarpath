#!/usr/bin/env node
/* 多益刷題區 聽力音檔：每個題組切成數個片段 toeic/audio/<題組 id>-<n>.mp3（規則與 toeic/app.js 的 clipsOf 相同）
   P1：1–4 = 四個描述；P2：0 = 問句、1–3 = 回應；P3：1…n = 對話每一句；P4：1 = 整段獨白。
   聲音：W 美式女 af_heart、M 美式男 am_michael、WB 英式女 bf_emma、MB 英式男 bm_george。已存在就跳過。需要 Kokoro 在跑。
   用法：node tools/gen_toeic_audio.mjs [toeic/data/t1-listening.js …]（預設處理 toeic/data/ 下所有 *-listening.js） */
import fs from "fs"; import path from "path";
const KOKORO = (process.env.KOKORO_URL || "http://localhost:8880").replace(/\/$/, ""), SPEED = +(process.env.SPEED || 0.95);
const VOICE = { W: "af_heart", M: "am_michael", WB: "bf_emma", MB: "bm_george" };
const LET = "ABCD";
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync("toeic/data").filter(f => f.endsWith("-listening.js")).map(f => "toeic/data/" + f);
const jobs = [];
for (const f of files) {
  const src = fs.readFileSync(f, "utf8"), name = src.match(/var (TOEIC_\w+)\s*=/)[1];
  const sets = new Function(src.replace(/var TOEIC_\w+\s*=/, "return "))();
  for (const s of sets) {
    const add = (n, text, v) => jobs.push({ out: `toeic/audio/${s.id}-${n}.mp3`, text, voice: VOICE[v] || VOICE.W });
    if (s.p === 1) s.opts.forEach((o, i) => add(i + 1, `${LET[i]}. ${o}`, s.v));
    if (s.p === 2) { add(0, s.q, s.qv); s.opts.forEach((o, i) => add(i + 1, `${LET[i]}. ${o}`, s.ov)); }
    if (s.p === 3) s.lines.forEach(([v, t], i) => add(i + 1, t, v));
    if (s.p === 4) add(1, s.text, s.v);
  }
  console.log(`${name}: ${sets.length} sets`);
}
fs.mkdirSync("toeic/audio", { recursive: true });
const todo = jobs.filter(j => !fs.existsSync(j.out));
console.log(`${jobs.length - todo.length} already · ${todo.length} to synth`);
let ok = 0, fail = 0, i = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (i < todo.length) { const j = todo[i++];
  try { const r = await fetch(KOKORO + "/v1/audio/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "kokoro", input: j.text, voice: j.voice, response_format: "mp3", speed: SPEED }) });
    if (!r.ok) throw new Error(r.status); fs.writeFileSync(j.out, Buffer.from(await r.arrayBuffer())); ok++; }
  catch (e) { fail++; console.error("fail", j.out, e.message); } } }));
console.log(`DONE toeic audio ok=${ok} fail=${fail}`);
