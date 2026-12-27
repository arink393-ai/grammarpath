// 換頁過場（armReveals）用的 class 會讓元素先變透明，所以不能和任何頁面元件的 class 撞名，否則該元件會永遠看不見。
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const src = html + fs.readdirSync(root).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n");
const fn = html.slice(html.indexOf("function armReveals()"), html.indexOf("function setNav("));
const used = [...new Set([...fn.matchAll(/classList\.add\("([^"]+)"\)/g)].map(m => m[1]))];
assert(used.length >= 3, "找不到過場 class");
const inMarkup = new Set([...src.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)));
for (const c of used) assert(!inMarkup.has(c), `過場 class「${c}」和頁面元件撞名`);
const hidden = [...html.matchAll(/^\.([\w-]+)\{opacity:0;transform:translateY/gm)].map(m => m[1]);
assert(hidden.some(c => used.includes(c)), "CSS 與 armReveals 的 class 名稱不一致");
console.log("page-reveal ok");
