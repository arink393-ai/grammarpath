/* 大考中心 1–6 級單字書（暖陽單字 BusStop 7000 與首頁單字遊戲共用）：資料完整、目錄字數一致 */
const test=require('node:test'), assert=require('node:assert');
const fs=require('fs'), path=require('path'), vm=require('vm'), ROOT=path.join(__dirname,'..');
const ctx={BUILTIN_BOOKS:[]}; vm.createContext(ctx);
const ids=['gsat1','gsat2','gsat3','gsat4','gsat5','gsat6'];
for(const id of ids) vm.runInContext(fs.readFileSync(path.join(ROOT,'vocab/data',id+'.js'),'utf8'),ctx);
const cat=new Function(fs.readFileSync(path.join(ROOT,'vocab/catalog.js'),'utf8')+';return VOCAB_CATALOG;')();
test('six levels, about 1,000 words each, every word has meaning and example',()=>{
  for(const id of ids){
    const b=ctx.BUILTIN_BOOKS.find(x=>x.id===id); assert.ok(b,id);
    assert.ok(b.words.length>=950&&b.words.length<=1010,`${id} ${b.words.length}`);
    for(const w of b.words){ assert.ok(w.w&&w.zh&&w.ex&&w.exZh,`${id} ${w.w}`); assert.ok(!w.q||Array.isArray(w.q)); }
    const c=cat.find(x=>x.id===id); assert.ok(c,`catalog ${id}`); assert.equal(c.count,b.words.length,`count ${id}`);
  }
  assert.ok(cat.findIndex(x=>x.id==='gsat1')<cat.findIndex(x=>x.id==='gsat3'),'gsat1 listed before gsat3');
});
test('busstop app script parses and loads the shared level data',()=>{
  const src=fs.readFileSync(path.join(ROOT,'busstop/app.js'),'utf8');
  new Function(src);
  for(const id of ids) assert.ok(src.includes("'"+id+"'"),id);
});
test('busstop verbs.js matches the verb bank in index.html (run tools/build_busstop_verbs.mjs after editing VF_SHEET/VF_GROUPS)',()=>{
  const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  const bank=src.slice(src.indexOf('const VF_SHEET=['),src.indexOf('function vfPrintWorksheet'));
  const grp=src.slice(src.indexOf('const VF_GROUPS=['),src.indexOf('function vfHi('));
  const [V,G]=new Function(bank+grp+';return [VF_SHEET,VF_GROUPS];')();
  const B=new Function(fs.readFileSync(path.join(ROOT,'busstop/verbs.js'),'utf8').replace('var BS_VERBS=','return '))();
  assert.equal(Object.keys(B.verbs).length,V.length);
  assert.deepEqual(B.groups.map(g=>g.w.join(' ')),G.map(g=>g.w));
  for(const v of V) assert.deepEqual(B.verbs[v[0]],v.slice(1),v[0]);
});
