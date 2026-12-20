#!/usr/bin/env node
/*
  gen_misc_voice.mjs — render the remaining browser-TTS listening surfaces to
  natural Kokoro voice, so the only machine-voice spot left is the deliberate
  British/accent comparison in 背單字 (which uses 有道 on purpose).

  Covers:
    - Grammar practice question read-aloud  → GQ_AUDIO   (audio/gq)  ~930 clips
    - Philosophy discussion questions + key words → PHIL_AUDIO (audio/phil)
    - Story vocabulary words (生詞寶典)      → SV_AUDIO   (audio/sv)

  Prereq: start Kokoro in another terminal —
    cd ~/github/Kokoro-FastAPI && ./start-gpu_mac.sh
  Then from the site folder:
    node tools/gen_misc_voice.mjs          # only new / changed items
    node tools/gen_misc_voice.mjs --force  # re-render everything

  Grammar question texts are read from curriculum/{basic,intermediate,advanced}.json;
  Philosophy and Story data are read from the literals in index.html. The spoken
  text for a grammar question MUST match index.html's speakTextOf() byte-for-byte,
  or the runtime key lookup misses and falls back to the browser voice.

  Config via env: KOKORO_URL (default http://localhost:8880), VOICE (default af_heart).
*/
import fs from "fs";
import path from "path";
import crypto from "crypto";

const ROOT   = process.cwd();
const HTML   = path.join(ROOT, "index.html");
const KOKORO = (process.env.KOKORO_URL || "http://localhost:8880").replace(/\/$/, "");
const VOICE  = process.env.VOICE || "af_heart";
const FORCE  = process.argv.includes("--force");

function extractArrayLiteral(src, marker){
  const m = src.indexOf(marker); if(m < 0) return null;
  const start = src.indexOf("[", m);
  let depth = 0, inStr = false, q = "", esc = false;
  for(let j=start;j<src.length;j++){
    const c = src[j];
    if(inStr){ if(esc) esc=false; else if(c==="\\") esc=true; else if(c===q) inStr=false; continue; }
    if(c==='"'||c==="'"||c==="`"){ inStr=true; q=c; }
    else if(c==="[") depth++;
    else if(c==="]"){ depth--; if(depth===0) return src.slice(start, j+1); }
  }
  return null;
}

// --- byte-identical copy of index.html's speakTextOf (do not "improve") ---
const stripTags = s => (s||"").replace(/<[^>]*>/g,"");
function speakTextOf(q){
  if(q.t==="fill"){ return stripTags(q.q).replace(/___\s*(\([^)]*\))?/g, " "+q.ans[0]+" ").replace(/\s+/g," ").trim(); }
  if(q.t==="order"){ return q.sent + "."; }
  if(q.t==="spot"){ return q.sent.replace(/\s+([.,!?])/g,"$1"); }
  if(q.t==="mcq"){ return stripTags(q.q).replace(/___+/g, ", blank, "); }
  return "";
}

function fname(prefix, text){ return prefix + crypto.createHash("sha256").update(text).digest("hex").slice(0,12) + ".mp3"; }
async function synth(text, speed){
  const res = await fetch(KOKORO + "/v1/audio/speech", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ model:"kokoro", voice:VOICE, input:text, response_format:"mp3", speed })
  });
  if(!res.ok) throw new Error("Kokoro " + res.status + ": " + (await res.text()).slice(0,150));
  const buf = Buffer.from(await res.arrayBuffer());
  if(buf.length < 800) throw new Error("tiny audio for “"+text+"”");
  return buf;
}

async function main(){
  try{ const h = await fetch(KOKORO+"/health"); if(!h.ok) throw 0; }
  catch{ console.error(`\n✗ Cannot reach Kokoro at ${KOKORO}. Start it:\n  cd ~/github/Kokoro-FastAPI && ./start-gpu_mac.sh\n`); process.exit(1); }

  const html = fs.readFileSync(HTML, "utf8");

  // feature config: var name, served dir, filename prefix
  const FEAT = {
    GQ_AUDIO:   { dir:"gq",   prefix:"g_" },
    PHIL_AUDIO: { dir:"phil", prefix:"h_" },
    SV_AUDIO:   { dir:"sv",   prefix:"v_" },
  };

  // collect unique {varName -> text -> speed}
  const want = { GQ_AUDIO:new Map(), PHIL_AUDIO:new Map(), SV_AUDIO:new Map() };
  const add = (v, text, speed) => { const t = String(text==null?"":text); if(t && !want[v].has(t)) want[v].set(t, speed); };

  // Grammar — from curriculum JSON, via speakTextOf
  for(const f of ["basic","intermediate","advanced"]){
    const arr = JSON.parse(fs.readFileSync(path.join(ROOT,"curriculum",f+".json"),"utf8"));
    arr.forEach(l => (l.q||[]).forEach(q => { const t = speakTextOf(q); if(t) add("GQ_AUDIO", t, 0.92); }));
  }
  // Philosophy — questions (+ intros) and key words
  const PHIL = eval("(" + extractArrayLiteral(html, "const PHIL = [") + ")");
  PHIL.forEach(p => {
    if(p.intro && p.intro.en) add("PHIL_AUDIO", p.intro.en, 0.95);
    (p.sections||[]).forEach(s => (s.qs||[]).forEach(x => { if(x.en) add("PHIL_AUDIO", x.en, 0.95); }));
    (p.vocab||[]).forEach(v => { if(v && v[0]) add("PHIL_AUDIO", v[0], 0.9); });
  });
  // Story vocab — inline STORIES + merged FABLES
  const STORIES = eval("(" + extractArrayLiteral(html, "const STORIES = [") + ")");
  let FABLES = [];
  const fl = extractArrayLiteral(html, "const FABLES = [");
  if(fl) FABLES = eval("(" + fl + ")");
  STORIES.concat(FABLES).forEach(s => (s.vocab||[]).forEach(v => { if(v && v[0]) add("SV_AUDIO", v[0], 0.9); }));

  // synth with per-dir resume
  const maps = { GQ_AUDIO:{}, PHIL_AUDIO:{}, SV_AUDIO:{} };
  const hashes = {}, hashPath = {};
  for(const v in FEAT){
    const d = path.join(ROOT, "audio", FEAT[v].dir);
    fs.mkdirSync(d, { recursive:true });
    hashPath[v] = path.join(d, ".hashes.json");
    hashes[v] = fs.existsSync(hashPath[v]) ? JSON.parse(fs.readFileSync(hashPath[v],"utf8")) : {};
  }
  // build the full task list (and the complete manifest, incl. reused items)
  const tasks = [];
  for(const v in FEAT){
    const { dir, prefix } = FEAT[v];
    for(const [text, speed] of want[v]){
      const file = fname(prefix, text), abs = path.join(ROOT,"audio",dir,file), rel = "audio/"+dir+"/"+file;
      maps[v][text] = rel;
      const sig = crypto.createHash("sha256").update(VOICE+"|"+speed+"|"+text).digest("hex");
      tasks.push({ v, text, speed, abs, sig, need: FORCE || hashes[v][text] !== sig || !fs.existsSync(abs) });
    }
  }
  const total = tasks.length;
  const todo = tasks.filter(t => t.need);
  const skipped = total - todo.length;
  const flush = () => { for(const k in FEAT) fs.writeFileSync(hashPath[k], JSON.stringify(hashes[k])); };

  // bounded-concurrency pool — Kokoro pipelines parallel requests far faster than serial
  const CONC = Math.max(1, parseInt(process.env.CONC || "6", 10));
  let made = 0, done = 0, failed = 0, next = 0;
  async function worker(){
    while(next < todo.length){
      const t = todo[next++];
      try{
        fs.writeFileSync(t.abs, await synth(t.text, t.speed));
        hashes[t.v][t.text] = t.sig; made++;
        if(made % 20 === 0) flush();
      }catch(e){ failed++; console.error(`\n  ✗ ${t.v} “${t.text.slice(0,40)}”: ${e.message}`); }
      done++;
      process.stdout.write(`\r  ${done}/${todo.length}  made ${made}  reused ${skipped}  failed ${failed}          `);
    }
  }
  await Promise.all(Array.from({length:CONC}, worker));
  flush();
  if(failed){ console.error(`\n✗ ${failed} clip(s) failed — not injecting manifest (rerun to retry).`); process.exit(1); }

  // inject the three manifests
  let out = html;
  for(const v in FEAT){
    const re = new RegExp("/\\*"+v+"_START\\*/[\\s\\S]*?/\\*"+v+"_END\\*/");
    if(!re.test(out)){ console.error("\n✗ "+v+" markers not found in index.html"); process.exit(1); }
    out = out.replace(re, `/*${v}_START*/const ${v}=${JSON.stringify(maps[v])};/*${v}_END*/`);
  }
  fs.writeFileSync(HTML, out);
  console.log(`\n\n✓ Done. Synthesised ${made}, reused ${skipped}, total ${total}. Voice ${VOICE}.`);
  console.log(`  GQ ${Object.keys(maps.GQ_AUDIO).length}, PHIL ${Object.keys(maps.PHIL_AUDIO).length}, SV ${Object.keys(maps.SV_AUDIO).length}.`);
  console.log("  Next: git add audio/gq audio/phil audio/sv index.html && git commit && git push");
}
main().catch(e=>{ console.error("\n✗ " + e.message); process.exit(1); });
