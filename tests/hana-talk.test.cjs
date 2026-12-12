const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
test('31 daily dialogues, automatic turns, denial and cleanup',async()=>{
 let Talk,level=0,now=0,poll,timer,voice;
 const track={readyState:'live',stop(){this.readyState='ended'}};
 const env={HTMLElement:class{},customElements:{define(_,c){Talk=c}},
 performance:{now:()=>now},setInterval:f=>poll=f,clearInterval:()=>poll=null,
 setTimeout:f=>timer=f,clearTimeout:()=>timer=null,document:{addEventListener(){},removeEventListener(){}},
 addEventListener(){},removeEventListener(){},SpeechSynthesisUtterance:class{},
 speechSynthesis:{speak:u=>voice=u,cancel(){}},navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[track],getAudioTracks:()=>[track]})}},
 Audio:class{play(){voice=this;return Promise.resolve()}pause(){}},AudioContext:class{state='running';resume(){return Promise.resolve()}close(){return Promise.resolve()}createAnalyser(){return {fftSize:128,getFloatTimeDomainData(a){a.fill(level)}}}createMediaStreamSource(){return {connect(){}}}}};
 env.window=env;
 vm.runInNewContext(fs.readFileSync(__dirname+'/../hana-talk.js','utf8'),env);
 const mode={parentNode:{append(){}}},el=new Talk(),select={},out={reset(){}},buttons=[{},{},{},{}],articles=[{},{}].map(()=>({classList:{toggle(){}},querySelector(){return this}}));
 el.parentNode={querySelector:()=>null};
 el.querySelector=q=>q==='[type=checkbox]'?mode:q==='select'?select:q==='strong'?articles[0]:out;
 el.querySelectorAll=q=>q==='footer button'?buttons:articles;
 el.connectedCallback();
 assert.equal(el.innerHTML.match(/<option>/g).length,31);
 for(let i=0;i<31;i++){
 select.selectedIndex=i;select.onchange();
 for(let j=0;j<3;j++){el.round=j;el.draw('');articles.forEach(a=>assert.ok(a.textContent))}
 }
 select.onchange();await el.begin();
 for(let i=0;i<3;i++){
 assert.equal(el.round,i);assert.equal(track.enabled,false);voice.onended();timer();
 assert.equal(track.enabled,true);level=0;poll();assert.equal(el.round,i);
 level=.1;poll();poll();poll();level=0;now+=1600;poll();
 }
 assert.ok(el.done);assert.equal(track.readyState,'ended');
 env.navigator.mediaDevices.getUserMedia=async()=>{throw Error()};
 await el.begin();voice.onended();timer();assert.match(out.textContent,/無法自動收音/);
 el.disconnectedCallback();assert.ok(!el.running);
 let rec;
 env.SpeechRecognition=class{start(){rec=this}abort(){}};
 select.selectedIndex=0;select.onchange();mode.checked=true;
 await el.begin();voice.onended();timer();
 const deliver=(engine,text)=>engine.onresult({results:[[{transcript:text}]]});
 deliver(rec,'A sandwich please');assert.equal(el.round,1);
 voice.onended();timer();deliver(rec,'purple elephants');assert.equal(el.round,1);
 voice.onended();voice.onended();timer();deliver(rec,'coffee please');assert.equal(el.round,2);
 voice.onended();voice.onended();timer();el.pause();deliver(rec,'to go');assert.equal(el.running,false);
 const field={value:'For here'};out.querySelector=()=>field;
 out.onsubmit({preventDefault(){}});assert.equal(el.done,true);assert.match(articles[0].textContent,/table/);
 mode.checked=false;
 track.readyState='live';env.navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[track]});
 const pending=el.begin();el.disconnectedCallback();await pending;assert.equal(track.readyState,'ended');
});
test('every suggested response and alternative answers',()=>{
 const env={HTMLElement:class{},customElements:{define(){}}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/../hana-talk.js','utf8').replace('class HanaTalk','globalThis.data={scenes,meaning};class HanaTalk'),env);
 const {scenes,meaning}=env.data;
 const misses=[];
 scenes.forEach((r,i)=>[0,1,2].forEach(n=>{if(meaning(i,n,r[2*n+2]).retry)misses.push([i,n,r[2*n+2]])}));
 assert.deepEqual(misses,[]);
 assert.match(meaning(0,1,'Coffee please').line,/coffee/);
 assert.ok(meaning(0,1,'a purple elephant').retry);
 assert.ok(meaning(1,2,'No thanks').end);
 assert.notEqual(meaning(3,2,'cash').line,meaning(3,2,'credit card').line);
});
test('choices, corrections, ambiguity, refusals and Kokoro paths',()=>{
 const env={HTMLElement:class{},customElements:{define(){}}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/../hana-talk.js','utf8').replace('class HanaTalk','globalThis.data={scenes,meaning,clips};class HanaTalk'),env);
 const {meaning,scenes,clips}=env.data;
 assert.match(meaning(3,2,"Not cash. I'll pay by card.").line,/card/);
 assert.match(meaning(3,2,"Card, actually make that cash.").line,/change/);
 assert.match(meaning(11,2,"I prefer the aisle instead of the window").line,/aisle/);
 assert.match(meaning(0,1,"I don't want tea, just coffee").line,/coffee/);
 assert.ok(meaning(3,2,"cash or card").retry);
 assert.ok(meaning(11,2,"Not the window").retry);
 assert.ok(meaning(19,0,"Maybe another time").end);
 assert.ok(!meaning(19,0,"Why not?").end);
 for(const [i,row] of scenes.entries())for(let j=0;j<3;j++){
  assert.ok(clips[row[1+j*2]]);
  const result=meaning(i,j,row[2+j*2]);
  if(result.line)assert.ok(clips[result.line],result.line);
 }
 for(const id of Object.values(clips))assert.ok(fs.statSync(__dirname+'/../audio/hana/'+id+'.mp3').size>1000);
});
