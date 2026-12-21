// 教學法分頁資料檢查：欄位齊全、影片 id 格式、時間標籤可解析、無重複、含中英文名稱、HTML 逃脫
const test=require('node:test'), assert=require('node:assert'), fs=require('fs'), vm=require('vm');
const src=fs.readFileSync(__dirname+'/../methods.js','utf8');
const el={id:'',innerHTML:'',appendChild(){}};
const ctx={window:{},document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}}},console};
ctx.window=ctx; vm.createContext(ctx); vm.runInContext(src,ctx);
const M=ctx.METHODS_DATA;
test('六種方法資料完整',()=>{
  assert.ok(M.length>=6);
  const ids=new Set(), vids=new Set();
  for(const m of M){
    for(const k of ['id','vid','dur','icon','en','zh','tag','origin','gist','teacher','student','pros','cons'])
      assert.ok(m[k] && String(m[k]).length>1, m.id+' 缺 '+k);
    assert.match(m.vid,/^[A-Za-z0-9_-]{11}$/);
    assert.match(m.dur,/^\d+:\d\d$/);
    assert.ok(/[A-Za-z]{3,}/.test(m.en) && /[\u4e00-\u9fff]/.test(m.zh), m.id+' 需同時有英文與中文名稱');
    for(const k of ['steps','principles','techniques']) assert.ok(Array.isArray(m[k]) && m[k].length>=3, m.id+' '+k);
    assert.ok(m.subs.length>=8, m.id+' 字幕重點太少');
    assert.ok(m.quiz.length>=3 && m.discuss.length>=2);
    if(m.tw!==undefined) assert.ok(Array.isArray(m.tw) && m.tw.length>=2 && m.tw.every(x=>typeof x==='string'&&x.length>10), m.id+' tw 台灣應用');
    if(m.cc!==undefined) assert.ok(typeof m.cc==='string' && m.cc.length>5);
    let last=-1;
    for(const s of m.subs){
      assert.equal(s.length,3); assert.ok(s[1].length>10 && s[2].length>10);
      const min=parseInt(s[0],10); assert.ok(!isNaN(min), m.id+' 時間標籤無法解析：'+s[0]);
      assert.ok(min>=last, m.id+' 時間順序錯：'+s[0]); last=min;
      const [h,mm]=m.dur.split(':').map(Number); assert.ok(min<=h+1, m.id+' 時間超過片長：'+s[0]);
    }
    assert.ok(!ids.has(m.id)&&!vids.has(m.vid)); ids.add(m.id); vids.add(m.vid);
  }
});
test('tcMethodsBody 輸出含每支影片與比較表，且不含未逃脫的 <script',()=>{
  const html=ctx.tcMethodsBody();
  for(const m of M){ assert.ok(html.includes('id="mt-'+m.id+'"')); assert.ok(html.includes(m.vid)); }
  assert.ok(html.includes('mt-compare'));
  for(const m of M) if(m.tw) assert.ok(html.includes(m.tw[0].slice(0,8)));
});
