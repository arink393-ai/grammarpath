#!/usr/bin/env node
/* 暖陽單字「不規則動詞三態」真人發音：每個動詞念「go, went, gone」＋過去式例句＋完成式／被動例句
   檔名沿用 vocab/audio/<字首>/<slug>.mp3（瀏覽器端用同樣規則找檔）；已存在就跳過。需要 Kokoro 在跑。 */
import fs from "fs"; import path from "path";
const KOKORO = (process.env.KOKORO_URL || "http://localhost:8880").replace(/\/$/, ""), VOICE = process.env.VOICE || "af_heart", SPEED = +(process.env.SPEED || 0.92);
const slug = t => String(t).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const out = s => path.join("vocab", "audio", /^[a-z]/.test(s) ? s[0] : "_", s + ".mp3");
const src = fs.readFileSync("busstop/verbs.js", "utf8"); const D = new Function(src.replace("var BS_VERBS=", "return "))();
const texts = new Set();
for (const [v1, v] of Object.entries(D.verbs)) {
  const [zh, v2, v3, ving, past, perf] = v, a = v2.split("/")[0], b = v3.split("/").pop();
  texts.add(`${v1}, ${a}, ${b}`); texts.add(past.replace("_", a)); texts.add(perf.replace("_", b));
}
const todo = [...texts].filter(t => !fs.existsSync(out(slug(t))));
console.log(`${texts.size - todo.length} already · ${todo.length} to synth`);
let ok = 0, fail = 0, i = 0;
await Promise.all(Array.from({ length: 6 }, async () => { while (i < todo.length) { const t = todo[i++];
  try { const r = await fetch(KOKORO + "/v1/audio/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "kokoro", input: t, voice: VOICE, response_format: "mp3", speed: SPEED }) });
    if (!r.ok) throw new Error(r.status); const f = out(slug(t)); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); ok++; }
  catch (e) { fail++; console.error("fail", t, e.message); } } }));
console.log(`DONE verbs audio ok=${ok} fail=${fail}`);
