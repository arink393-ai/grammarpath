/* 寫作建議：文法改完後給「怎麼寫會更好」；改寫要正確、好文章不亂建議 */
const test=require('node:test'), assert=require('node:assert');
const fs=require('fs'), path=require('path'), ROOT=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const bank=src.slice(src.indexOf('const VF_SHEET=['),src.indexOf('function vfPrintWorksheet'));
const leg=src.slice(src.indexOf('const LegacyGC = (function(){'),src.indexOf('const GC = window.EnglishCatBridge'));
global.window=global;
global.VF_SHEET=new Function(bank+';return VF_SHEET;')();
global.GC=require(path.join(ROOT,'english-cat-bridge.js')).createBridge(new Function(bank+leg+';return LegacyGC;')());
const T=require(path.join(ROOT,'gc-tips.js'));
const applied=(text,tag)=>{ const s=T.suggest(text).find(x=>x.title.includes(tag)||x.tag===tag); assert.ok(s,`no tip "${tag}" for: ${text}`); return T.apply(text,s,0); };

test('rewrites are concrete and correct',()=>{
  assert.equal(applied('I was very tired. Because I ran a lot.','Because'),'I was very tired because I ran a lot.');
  assert.equal(applied('I like dogs. They are cute.','because'),'I like dogs because they are cute.');
  assert.equal(applied('I went to the park. I played basketball.','兩個短句'),'I went to the park and played basketball.');
  assert.equal(applied('I like dogs. I like cats.','兩個短句'),'I like dogs and cats.');
  assert.equal(applied('I was tired. But I was happy.','But'),'I was tired, but I was happy.');
  assert.equal(applied('It was very good.','very good'),'It was great.');
  assert.equal(applied('It was a very important day.','very important'),'It was an essential day.');
  assert.equal(applied('Yesterday I went to the zoo and I saw lions and I saw tigers and then we ate lunch and we went home very late at night.','太長'),
    'Yesterday I went to the zoo and I saw lions and I saw tigers. Then we ate lunch and we went home very late at night.');
  assert.equal(applied('I went to school every day. I ate lunch at noon. I played ball after school.','開頭'),
    'I went to school every day. I ate lunch at noon. After school, I played ball.');
});
test('does not over-suggest on good writing or change meaning',()=>{
  assert.deepEqual(T.suggest('My dog is an excellent swimmer. When it rains, he hides under the bed because he is afraid of thunder. However, he loves the beach.').map(x=>x.title),[]);
  assert.ok(!T.suggest('The test was not very difficult.').some(x=>/very/.test(x.title)),'not very X keeps very');
  assert.ok(!T.suggest('I am Tom. I am 13 years old.').some(x=>x.tag==='句子連起來'));
  assert.ok(!T.suggest('I am tired. I went home.').some(x=>x.tag==='句子連起來'),'no tense mixing');
});
test('every applied rewrite passes the grammar check',()=>{
  const texts=['I was very tired. Because I ran a lot.','I like dogs. They are cute.','I got up at seven. I ate breakfast. I went to school. I played with my friends.','It was a very good day. She is very nice.'];
  for(const t of texts) for(const s of T.suggest(t)) (s.edits||[]).forEach((_,n)=>{
    const out=T.apply(t,s,n); assert.deepEqual(GC.check(out).filter(x=>x.sev==='err').map(x=>x.snip),[],out);
  });
});
