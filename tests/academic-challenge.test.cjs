const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A=require('../academic-challenge.js'),S=require('../progress-sync.js').ProgressSync,B=require('../english-cat-bridge.js');
const data=cans=>({cans,xp:20,unlocked:{},completed:{intro:true}});
test('only signed-in users with 1000 cans may unlock; invalid balances do not mutate data',()=>{
 for(const cans of [0,999,-1,NaN,Infinity,1000.5,'1000']){const original=data(cans);assert.equal(A.purchase(original,'A').ok,false);assert.deepEqual(original,data(cans));}
 assert.equal(A.purchase(data(1000),null).reason,'login');
});
test('exact cost, permanent entitlement and second use never charge twice',()=>{
 const original=data(1500),first=A.purchase(original,'A');
 assert.equal(first.charged,1000);assert.equal(first.data.cans,500);assert.equal(original.cans,1500);
 assert.equal(A.owned(first.data,'A'),true);assert.equal(A.owned(first.data,null),false);
 const second=A.purchase(first.data,'A');assert.equal(second.charged,0);assert.equal(second.data.cans,500);
 assert.equal(A.purchase(data(1000),'A').data.cans,0);
});
test('a flag without purchase receipt does not grant premium access',()=>{
 const p=data(0);p.unlocked[A.KEY]=true;assert.equal(A.owned(p,'A'),false);
});
test('two-device same purchase is paid once while remote earnings are retained',()=>{
 const base=data(1500),local=A.purchase(base,'A').data,remote=A.purchase({...base,cans:1700},'A').data;
 const merged=S.merge(base,local,remote);assert.equal(merged.cans,700);assert.equal(A.owned(merged,'A'),true);
 assert.equal(S.merge(base,local,local).cans,500);
});
test('same-purchase correction happens before clamping and does not refund an old purchase',()=>{
 const base=data(1200),local=A.purchase(base,'A').data,remote={...A.purchase(base,'A').data,cans:100};
 assert.equal(S.merge(base,local,remote).cans,100);
 const purchased=A.purchase(data(2000),'A').data;
 assert.equal(S.merge(purchased,{...purchased,cans:900},{...purchased,cans:1200}).cans,1100);
});
function harness(cans=1200){
 let user={id:'A',email:'a@example.test'},key='progress_A',confirmed=true,writeError=false,lockHook=null,confirmHook=null;
 const memory=new Map([[key,JSON.stringify(data(cans))]]),snapshots=[],messages=[];
 const store={data:data(cans),defaults:()=>data(0),save(){try{storage.setItem(context.STORE_KEY,JSON.stringify(this.data));}catch{}}};
 const storage={getItem:k=>memory.get(k)||null,setItem(k,value){if(writeError)throw Error('quota');memory.set(k,value);snapshots.push(JSON.parse(value));}};
 const context={AcademicChallenge:A,currentUser:()=>user,STORE_KEY:key,store,localStorage:storage,navigator:{locks:{async request(name,fn){if(lockHook)await lockHook();return fn();}}},CLOUD:{on:false,user:null},app:{innerHTML:''},toast:message=>messages.push(message),paintHeader:()=>{},openAuthModal:()=>messages.push('login'),document:{getElementById:id=>id==='academicPanel'?{textContent:''}:null},confirm:()=>{confirmHook?.();return confirmed;},ACADEMIC_GC:null};
 context.window=context;vm.createContext(context);vm.runInContext(fs.readFileSync('academic-challenge-ui.js','utf8'),context);
 return {context,store,memory,snapshots,messages,setConfirm:v=>confirmed=v,setWriteError:v=>writeError=v,setLockHook:fn=>lockHook=fn,setConfirmHook:fn=>confirmHook=fn,switchAccount(){user={id:'B',email:'b@example.test'};context.STORE_KEY='progress_B';store.data=data(50);memory.set('progress_B',JSON.stringify(data(50)));}};
}
test('UI cancellation leaves balance, receipts and storage untouched',async()=>{
 const h=harness();h.setConfirm(false);await h.context.academicUnlock();assert.equal(h.store.data.cans,1200);assert.equal(h.snapshots.length,0);
});
test('UI charges once across repeated clicks and persists complete snapshots',async()=>{
 const h=harness();await Promise.all([h.context.academicUnlock(),h.context.academicUnlock()]);
 assert.equal(h.store.data.cans,200);assert.equal(A.owned(h.store.data,'A'),true);
 for(const snapshot of h.snapshots){assert.equal(snapshot.cans,200);assert.equal(A.owned(snapshot,'A'),true);}
 await h.context.academicUnlock();assert.equal(h.store.data.cans,200);
});
test('storage failure does not charge or unlock',async()=>{
 const h=harness();h.setWriteError(true);await h.context.academicUnlock();assert.equal(h.store.data.cans,1200);assert.equal(A.owned(h.store.data,'A'),false);
});
test('account change while acquiring the lock cannot debit the new or old account',async()=>{
 const h=harness();h.setLockHook(async()=>h.switchAccount());await h.context.academicUnlock();
 assert.equal(h.store.data.cans,50);assert.equal(JSON.parse(h.memory.get('progress_A')).cans,1200);assert.equal(h.snapshots.length,0);
});
test('latest stored balance is rechecked after confirmation, not the stale displayed balance',async()=>{
 const h=harness();h.setConfirmHook(()=>h.memory.set('progress_A',JSON.stringify(data(100))));await h.context.academicUnlock();
 assert.equal(JSON.parse(h.memory.get('progress_A')).cans,100);assert.equal(h.snapshots.length,0);
});
test('returning to a paid account restores the entitlement; another account stays locked',()=>{
 const h=harness();const paid=A.purchase(data(1000),'A').data;h.memory.set('progress_A',JSON.stringify(paid));
 assert.equal(A.owned(JSON.parse(h.memory.get('progress_A')),'A'),true);
 h.switchAccount();assert.equal(A.owned(h.store.data,'B'),false);
});
test('locked direct route has no writing tools and premium bridge rechecks access on every action',()=>{
 const h=harness(999);h.context.renderAcademicChallenge();assert.ok(h.context.app.innerHTML.includes('尚未解鎖'));assert.ok(!h.context.app.innerHTML.includes('id="academicText"'));
 assert.ok(h.context.app.innerHTML.includes('disabled'));assert.ok(!h.context.app.innerHTML.includes('英文貓助手'));
 let canUse=true;const gc=B.createBridge({check:()=>[]},{canUse:()=>canUse}),text='i am agree',item=gc.check(text)[0];
 canUse=false;assert.deepEqual(gc.check(text),[]);assert.equal(gc.apply(item,text,{},true),null);assert.equal(gc.autofix(text),text);
});
test('basic grammar and writing stay separate from premium tools, including guest shared writing',()=>{
 const html=fs.readFileSync('index.html','utf8');assert.ok(html.includes('const GC = LegacyGC;'));
 const normal=html.slice(html.indexOf('function gcLive('),html.indexOf('/* =====================================================\n   口說練習 Speaking'));
 assert.ok(!normal.includes('英文貓助手'));assert.ok(!normal.includes('EnglishCatUI'));assert.ok(normal.includes('GC.check(text)'));
 assert.ok(html.includes('createBridge(LegacyGC,{canUse:academicOwned})'));assert.ok(html.includes('h[0]==="academic-paper"'));
});
