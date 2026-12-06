/* 文法檢查新規則＋「一步一步改」：抓得到常見錯、不誤判正確句、解說有中文字義 */
const test=require('node:test'), assert=require('node:assert');
const fs=require('fs'), path=require('path'), ROOT=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const bank=src.slice(src.indexOf('const VF_SHEET=['),src.indexOf('function vfPrintWorksheet'));
const leg=src.slice(src.indexOf('const LegacyGC = (function(){'),src.indexOf('const GC = window.EnglishCatBridge'));
global.window=global;
global.VF_SHEET=new Function(bank+';return VF_SHEET;')();
const LegacyGC=new Function(bank+leg+';return LegacyGC;')();
global.GC=require(path.join(ROOT,'english-cat-bridge.js')).createBridge(LegacyGC);
require(path.join(ROOT,'gc-dict.js'));
const C=require(path.join(ROOT,'gc-coach.js'));
const fixAll=t=>GC.autofix(t);

test('catches verb-form and noun errors',()=>{
  const cases={
    'Yesterday I go to the park and play basketball.':'Yesterday I went to the park and played basketball.',
    'I have ate lunch.':'I have eaten lunch.',
    'The letter was wrote by Amy.':'The letter was written by Amy.',
    'Can she plays piano?':'Can she play piano?',
    'I want to went home.':'I want to go home.',
    'I have two cat.':'I have two cats.',
    'I very like it.':'I really like it.',
    'I listen music.':'I listen to music.',
    "Let's go to home.":"Let's go home.",
    'This is more better.':'This is better.',
    'I am interesting in math.':'I am interested in math.',
  };
  for(const [bad,good] of Object.entries(cases)) assert.equal(fixAll(bad),good,bad);
});
test('does not flag correct sentences',()=>{
  for(const s of ['Yesterday I went to the park and played basketball.','Does she like cats? Did he go home?','He put the book on the desk.','I want to go home.','There are two hours left.','The movie was interesting.','I saw him run.','I will go to school tomorrow and play with my friends.','My mom cooks dinner every day.'])
    assert.deepEqual(GC.check(s).filter(x=>x.sev==='err').map(x=>x.snip),[],s);
});
test('coach focuses on the single changed word and explains it',()=>{
  const text='She have a apple.';
  const items=C.issuesOf(text);
  const f=C.focusOf(items[0],text);
  assert.equal(text.slice(f.i,f.j),'have'); assert.equal(f.to,'has');
  assert.match(C.why(items[0],text),/第三人稱單數/);
  const past=C.issuesOf('Yesterday I go home.')[0];
  assert.match(C.why(past,'Yesterday I go home.').replace(/<[^>]+>/g,''),/go → went → gone/);
});
test('gloss looks up base forms',()=>{
  assert.equal(C.gloss('went').base,'go'); assert.equal(C.gloss('went').form,'過去式');
  assert.equal(C.gloss('dogs').form,'複數'); assert.equal(C.gloss('children').base,'child');
  assert.ok(C.gloss('basketball').zh.includes('籃球'));
});
