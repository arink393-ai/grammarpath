/* 大考中心 1–6 級單字書（暖陽單字 BusStop 7000 與每日單字共用）：資料完整、目錄字數一致 */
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
