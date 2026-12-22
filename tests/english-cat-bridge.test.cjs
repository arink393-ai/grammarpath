const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const local=fs.existsSync(path.join(__dirname,'english-cat-engine.js'));
const base=local?__dirname:path.resolve(__dirname,'..');
const E=require(path.join(base,'english-cat-engine.js')),B=require(path.join(base,'english-cat-bridge.js'));
for(const fixture of E.catalog.parityFixtures)test('Swift/browser parity: '+fixture.text,()=>{
  assert.equal(E.corrected(fixture.text,fixture.options),fixture.corrected);
  assert.equal(E.natural(fixture.text,fixture.options),fixture.natural);
  assert.deepEqual(E.suggestions(fixture.text,fixture.options).map(({ruleID,i,j,replacement,requiresConfirmation})=>({ruleID,i,j,replacement,requiresConfirmation})),fixture.suggestions);
});
test('exact duplicate occurrence, UTF16, stale text and updated protection',()=>{
  const text='🐈 teh cat and teh dog',item=E.suggestions(text).filter(it=>it.ruleID==='the')[1];
  assert.equal(E.apply(item,text), '🐈 teh cat and the dog');
  assert.equal(E.apply(item,text+'!'),null);
  assert.equal(E.apply(item,text,{protectedTerms:['teh dog']}),null);
});
test('urgency requires explicit confirmation and cannot enter batch',()=>{
  const text='as soon as possible',opt={context:'business',intent:'gentleFollowUp'},item=E.suggestions(text,opt)[0];
  assert.ok(item.requiresConfirmation);assert.equal(E.apply(item,text,opt),null);
  assert.equal(E.apply(item,text,opt,true),'when you get a chance');assert.equal(E.corrected(text,opt),text);
});
test('semantic tokens are retained',()=>{
  assert.equal(E.allows('might send 12','will send 12'),false);assert.equal(E.allows('not ready','ready'),false);
  assert.equal(E.allows('2026-12-03','2026-12-04'),false);assert.equal(E.allows("He don't","He doesn't"),true);
});
const indexPath=local?path.resolve(base,'../grammarpath-bridge/index.html'):path.join(base,'index.html');
function legacy(){const html=fs.readFileSync(indexPath,'utf8');const start=html.indexOf('const LegacyGC = (function(){'),end=html.indexOf('const GC = ',start);assert.ok(start>0&&end>start);return vm.runInNewContext(html.slice(start,end)+';LegacyGC');}
test('island adapter retains existing rules, de-duplicates overlap, and protects code',()=>{
  const gc=B.createBridge(legacy());
  assert.equal(gc.autofix('He have a apple.'),'He has an apple.');
  assert.equal(gc.autofix('i am agree.'),'I agree.');
  assert.equal(gc.check('i am agree.').filter(it=>it.sev==='err').length,1);
  assert.equal(gc.autofix('Teh brand.',{protectedTerms:['Teh']}),'Teh brand.');
  assert.equal(gc.autofix('`teh` is code.'),'`teh` is code.');
});
test('island adapter never auto-selects a progressive interpretation or style rewrite',()=>{
  const gc=B.createBridge(legacy());assert.equal(gc.autofix('I am go.'),'I am go.');
  assert.ok(gc.check('I am go.').find(it=>it.cat==='be＋動詞').requiresConfirmation);
  assert.equal(gc.check('I am open.').length,0);   /* open 是形容詞（I am open to ideas），不是 be＋動詞的錯 */
  assert.equal(gc.autofix('It is very good.'),'It is very good.');
  assert.equal(gc.autofix('as soon as possible',{intent:'gentleFollowUp'}),'As soon as possible');
});
function harness(){
  const elements=new Map(),handlers={};let confirmed=false;
  function area(){return{markup:'',nodes:new Map(),output:null,set innerHTML(value){this.markup=value;this.nodes=new Map();this.output=value.includes('data-gc-output')?area():null;for(const key of ['context','intent','terms','batch','undo','preview'])if(value.includes('data-gc-'+key))this.nodes.set('[data-gc-'+key+']',{open:value.includes('data-gc-preview open'),addEventListener(type,fn){this[type]=fn;}});this.applyNodes=Array.from(value.matchAll(/data-gc-apply="(\d+)"/g),match=>({dataset:{gcApply:match[1]},addEventListener(type,fn){this[type]=fn;}}));},get innerHTML(){return this.output?this.markup.replace('<div data-gc-output></div>',this.output.markup):this.markup;},querySelector(q){return q==='[data-gc-output]'?this.output:this.nodes.get(q)||this.output?.querySelector(q)||null;},querySelectorAll(){return this.output?this.output.querySelectorAll():this.applyNodes||[];}};}
  const panel=area();panel.id='gcPanel';
  const ta={id:'gcIn',value:'',isConnected:true,dispatchEvent(event){handlers.input?.(event);}};
  elements.set('gcIn',ta);elements.set('gcPanel',panel);
  const root={document:{getElementById:id=>elements.get(id)},setTimeout:()=>1,clearTimeout:()=>{},Event:class{constructor(type){this.type=type;}},confirm:()=>confirmed};
  vm.runInNewContext(fs.readFileSync(path.join(base,'english-cat-ui.js'),'utf8'),root);
  const gc=B.createBridge(legacy()),ui=root.EnglishCatUI;
  handlers.input=()=>ui.live(ta,'gcPanel',gc);
  return{root,gc,ui,ta,panel,setConfirmed:value=>confirmed=value};
}
test('UI batch, input event, undo and manual typing preserve text',()=>{
  const h=harness();h.ta.value='i am agree.';h.ui.render(h.panel,h.ta.value,h.ta.id,h.gc);
  h.panel.querySelector('[data-gc-batch]').click();assert.equal(h.ta.value,'I agree.');
  h.panel.querySelector('[data-gc-undo]').click();assert.equal(h.ta.value,'i am agree.');
  h.panel.querySelector('[data-gc-batch]').click();h.ta.value='My own edit';h.ui.live(h.ta,'gcPanel',h.gc);
  assert.equal(h.ui.session(h.ta).history.length,0);
});
test('UI cancels risky changes, confirms them, and rejects stale cards',()=>{
  const h=harness();h.ta.value='It is very good.';h.ui.render(h.panel,h.ta.value,h.ta.id,h.gc);
  const button=h.panel.querySelectorAll().find(node=>h.panel.innerHTML.includes('確認意思後採用'));
  button.click();assert.equal(h.ta.value,'It is very good.');
  h.setConfirmed(true);button.click();assert.equal(h.ta.value,'It is excellent.');
  h.ui.undo(h.ta,h.panel,h.gc);const stale=h.panel.querySelectorAll()[0];h.ta.value='Changed';stale.click();assert.equal(h.ta.value,'Changed');
});
test('protection edits update state before blur and survive a pending text render',()=>{
  const h=harness();h.ta.value='Teh needs advices.';h.ui.render(h.panel,h.ta.value,'gcIn',h.gc);
  h.ui.live(h.ta,'gcPanel',h.gc);
  const field=h.panel.querySelector('[data-gc-terms]');
  field.input({target:{value:'Teh'}});
  assert.equal(h.ui.session(h.ta).options.protectedTerms[0],'Teh');
  h.ui.render(h.panel,h.ta.value,'gcIn',h.gc);
  assert.equal(h.panel.querySelector('[data-gc-terms]'),field,'Input node stays mounted while results update');
  h.panel.querySelector('[data-gc-batch]').click();assert.equal(h.ta.value,'Teh needs advice.');
});
test('UI safely escapes input and an empty draft does not claim correctness',()=>{
  const h=harness();h.ui.render(h.panel,'','gcIn',h.gc);assert.ok(h.panel.innerHTML.includes('內容不會因文法檢查而上傳'));
  h.ta.value='<img src=x onerror=alert(1)> teh';h.ui.session(h.ta).preview=true;h.ui.render(h.panel,h.ta.value,'gcIn',h.gc);
  assert.ok(!h.panel.innerHTML.includes('<img src=x'));assert.ok(h.panel.innerHTML.includes('&lt;img'));
});
test('offline cache includes every bridge asset and versions match HTML',()=>{
  const html=fs.readFileSync(indexPath,'utf8'),folder=path.dirname(indexPath),offline=fs.readFileSync(path.join(folder,'offline-content.js'),'utf8'),sw=fs.readFileSync(path.join(folder,'sw.js'),'utf8');
  for(const file of ['english-cat.css','english-cat-rules.js','english-cat-engine.js','english-cat-bridge.js','english-cat-ui.js']){
    const asset=html.match(new RegExp(file.replace(/\./g,'\\.')+'\\?v=[^"\\s]+'))?.[0];assert.ok(asset,file);assert.ok(offline.includes("'"+asset+"'"),asset);assert.ok(sw.includes('"./'+asset+'"'),asset);
  }
});
