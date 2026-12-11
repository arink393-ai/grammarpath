#!/usr/bin/env node
/* 從 index.html 的 VF_SHEET（動詞三態題庫）與 VF_GROUPS（依母音分組）產生 busstop/verbs.js，
   給暖陽單字的「不規則動詞三態」路線用。改了 index.html 的動詞題庫後重跑：node tools/build_busstop_verbs.mjs */
import fs from "fs";
const src = fs.readFileSync("index.html", "utf8");
const bank = src.slice(src.indexOf("const VF_SHEET=["), src.indexOf("function vfPrintWorksheet"));
const grp = src.slice(src.indexOf("const VF_GROUPS=["), src.indexOf("function vfHi("));
const [V, G] = new Function(bank + grp + ";return [VF_SHEET, VF_GROUPS];")();
const by = Object.fromEntries(V.map(v => [v[0], v]));
const groups = G.map(g => ({ t: g.t, r: g.r, w: g.w.split(" ") }));
const verbs = {};
for (const g of groups) for (const k of g.w) { if (!by[k]) throw new Error("VF_GROUPS 有題庫沒有的動詞：" + k); verbs[k] = by[k].slice(1); }
if (Object.keys(verbs).length !== V.length) throw new Error("有動詞沒有分組");
fs.writeFileSync("busstop/verbs.js", "/* 自動產生：node tools/build_busstop_verbs.mjs（來源：index.html 的 VF_SHEET、VF_GROUPS） */\nvar BS_VERBS=" + JSON.stringify({ groups, verbs }) + ";\n");
console.log("busstop/verbs.js", Object.keys(verbs).length, "verbs,", groups.length, "groups");
