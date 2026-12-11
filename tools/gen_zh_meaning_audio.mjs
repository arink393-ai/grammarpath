#!/usr/bin/env node
/*
  gen_zh_meaning_audio.mjs — 暖陽單字「耳機播報」的中文釋義預錄音（鎖屏時手機語音不會念，預錄的才會）
  對象：vocab/data/gsat1–6.js 每個字，念「詞性，中文」，例：動詞，增強，提升
  輸出：vocab/audio-zh/<字首>/<英文單字 slug>.m4a（AAC 24kbps 單聲道，用 macOS afconvert 轉）
  需要：Kokoro 在跑（cd ~/github/Kokoro-FastAPI && ./start-gpu_mac.sh）
  用法：node tools/gen_zh_meaning_audio.mjs   （可續跑，已存在就跳過）
  Env：KOKORO_URL、VOICE（zf_xiaoxiao）、CONC（6）
*/
import fs from "fs"; import path from "path"; import vm from "vm"; import os from "os"; import { execFileSync } from "child_process";
const ROOT = process.cwd(), OUT = path.join(ROOT, "vocab", "audio-zh");
const KOKORO = (process.env.KOKORO_URL || "http://localhost:8880").replace(/\/$/, ""), VOICE = process.env.VOICE || "zf_xiaoxiao", CONC = +(process.env.CONC || 6);
const slug = t => String(t).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const shard = s => (/^[a-z]/.test(s) ? s[0] : "_");
const POSZH = { "n.": "名詞", "v.": "動詞", "adj.": "形容詞", "adv.": "副詞", "prep.": "介係詞", "conj.": "連接詞", "pron.": "代名詞", "art.": "冠詞", "aux.": "助動詞", "interj.": "感嘆詞" };
export const zhLine = w => {
  const pos = String(w.pos || "").split("/").map(x => POSZH[x.replace(/[()]/g, "")] || "").filter(Boolean).slice(0, 2).join("、");
  const zh = String(w.zh).replace(/（[^）]*）|\([^)]*\)/g, "").replace(/[；;／/]/g, "，").replace(/…/g, "什麼").replace(/，+/g, "，").replace(/^，|，$/g, "");
  return (pos ? pos + "，" : "") + zh;
};
const ctx = { BUILTIN_BOOKS: [] }; vm.createContext(ctx);
for (const f of ["gsat1", "gsat2", "gsat3", "gsat4", "gsat5", "gsat6"]) vm.runInContext(fs.readFileSync(path.join(ROOT, "vocab/data", f + ".js"), "utf8"), ctx);
const seen = new Set(), todo = [];
for (const b of ctx.BUILTIN_BOOKS) for (const w of b.words) {
  const s = slug(w.w); if (!s || seen.has(s)) continue; seen.add(s);
  const out = path.join(OUT, shard(s), s + ".m4a"); if (!fs.existsSync(out)) todo.push({ w, out });
}
console.log(`${seen.size - todo.length} already done · ${todo.length} to synth · voice=${VOICE}`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "zh-"));
let ok = 0, fail = 0, i = 0; const t0 = Date.now();
async function one({ w, out }) {
  const r = await fetch(KOKORO + "/v1/audio/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "kokoro", input: zhLine(w), voice: VOICE, response_format: "mp3", speed: 1.0 }) });
  if (!r.ok) throw new Error(r.status);
  const mp3 = path.join(tmp, slug(w.w) + ".mp3"); fs.writeFileSync(mp3, Buffer.from(await r.arrayBuffer()));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "24000", "-c", "1", mp3, out]); fs.unlinkSync(mp3);
}
await Promise.all(Array.from({ length: CONC }, async () => {
  while (i < todo.length) { const job = todo[i++]; try { await one(job); ok++; } catch (e) { fail++; console.error("fail", job.w.w, e.message); }
    if ((ok + fail) % 200 === 0) process.stdout.write(`  ${ok + fail}/${todo.length} ok=${ok} fail=${fail}\n`); }
}));
console.log(`DONE zh. ok=${ok} fail=${fail} in ${((Date.now() - t0) / 60000).toFixed(1)}m`);
