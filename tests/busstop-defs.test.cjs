/* 暖陽單字 BusStop 7000 英文解釋（本站自寫，tools/vocab-src/defs/ → build_wordinfo.py → vocab/info/）＋劍橋字典連結 */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function info(){const all={};const c={VOCAB_INFO_ADD:(_,d)=>Object.assign(all,d)};for(const f of fs.readdirSync(path.join(root,'vocab/info')))vm.runInNewContext(fs.readFileSync(path.join(root,'vocab/info',f),'utf8'),c);return all;}
test('every Level 1–6 headword has a learner English definition that does not use the word itself',()=>{
 const I=info(),c={BUILTIN_BOOKS:[]};for(const n of [1,2,3,4,5,6])vm.runInNewContext(fs.readFileSync(path.join(root,`vocab/data/gsat${n}.js`),'utf8'),c);
 const words=c.BUILTIN_BOOKS.flatMap(b=>b.words);const uniq=new Set(words.map(w=>w.w.toLowerCase()));assert.equal(uniq.size,5960);
 for(const w of words){const d=(I[w.w.toLowerCase()]||{}).def;assert.ok(d&&d.length>=8&&d.length<=160,'missing or bad definition: '+w.w);
  const head=w.w.replace(/\(.*?\)|\/.*/g,'').trim().toLowerCase();if(head.length>=3)assert.ok(!new RegExp('(?<![a-z])'+head.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z])').test(d.toLowerCase()),'definition uses the word itself: '+w.w);}
});
test('BusStop shows the definition and links every word to the Cambridge Dictionary search',()=>{
 const src=fs.readFileSync(path.join(root,'busstop/app.js'),'utf8');
 assert.match(src,/dictionary\.cambridge\.org\/search\/direct\/\?datasetsearch=english&q='/);
 assert.ok((src.match(/cambLink\(w,/g)||[]).length>=2,'link on the learning card and in the word list');
 const v=src.match(/vocab\/info\/' \+ c \+ '\.js\?v=(\d+)/)[1];
 assert.ok(fs.readFileSync(path.join(root,'offline-content.js'),'utf8').includes(`vocab/info/a.js?v=${v}'`),'offline list uses the same vocab/info version');
});
