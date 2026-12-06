/* 產生 gc-dict.js：文法檢查「一步一步改」點字看中文用的小字典。
   來源：vocab/data/*.js（國中 + 學測單字書）＋下方 CORE（基本功能字，單字書沒收的 a / the / is / my…）
   執行：node tools/build_gc_dict.mjs */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const CORE = {
 a:["art.","一個（子音開頭的字前）"],an:["art.","一個（母音開頭的字前）"],the:["art.","這個；那個（特定的）"],
 i:["pron.","我（主詞，永遠大寫）"],me:["pron.","我（受詞）"],my:["det.","我的"],mine:["pron.","我的（東西）"],myself:["pron.","我自己"],
 you:["pron.","你；你們"],your:["det.","你的；你們的"],yours:["pron.","你的（東西）"],
 he:["pron.","他（主詞）"],him:["pron.","他（受詞）"],his:["det.","他的"],she:["pron.","她（主詞）"],her:["pron.","她；她的"],hers:["pron.","她的（東西）"],
 it:["pron.","它；牠"],its:["det.","它的；牠的"],we:["pron.","我們（主詞）"],us:["pron.","我們（受詞）"],our:["det.","我們的"],
 they:["pron.","他們（主詞）"],them:["pron.","他們（受詞）"],their:["det.","他們的"],
 this:["det.","這個"],that:["det.","那個；（連接詞）that"],these:["det.","這些"],those:["det.","那些"],
 be:["v.","是（be 動詞原形）"],am:["v.","是（I 用）"],is:["v.","是（he / she / it／單數用）"],are:["v.","是（you / we / they／複數用）"],
 was:["v.","是（am / is 的過去式）"],were:["v.","是（are 的過去式）"],been:["v.","be 的過去分詞"],being:["v.","be 的現在分詞"],
 do:["v.","做；（助動詞）"],does:["v.","做；（助動詞，he / she / it 用）"],did:["v.","做；（助動詞）do 的過去式"],done:["v.","do 的過去分詞"],
 have:["v.","有；吃；（完成式助動詞）"],has:["v.","有（he / she / it 用）"],had:["v.","有；have 的過去式"],
 can:["aux.","能；會"],could:["aux.","能（can 的過去式）；可以"],will:["aux.","將會"],would:["aux.","將會（will 的過去式）；願意"],
 shall:["aux.","將；…好嗎"],should:["aux.","應該"],must:["aux.","必須"],may:["aux.","可以；可能"],might:["aux.","可能"],
 not:["adv.","不"],no:["det.","沒有；不"],yes:["adv.","是的"],
 and:["conj.","和；而且"],or:["conj.","或者"],but:["conj.","但是"],so:["conj.","所以；那麼"],because:["conj.","因為"],if:["conj.","如果"],
 when:["conj.","當…的時候；何時"],while:["conj.","當…的時候"],than:["conj.","比"],then:["adv.","然後；那時"],
 to:["prep.","到；（不定詞）to + 原形動詞"],of:["prep.","…的"],in:["prep.","在…裡面"],on:["prep.","在…上面；在（星期幾）"],at:["prep.","在（某地點／時刻）"],
 for:["prep.","為了；給"],with:["prep.","和…一起；用"],from:["prep.","從"],by:["prep.","被；藉由；在…旁邊"],about:["prep.","關於"],
 into:["prep.","進入"],up:["adv.","向上"],down:["adv.","向下"],out:["adv.","出去"],off:["adv.","離開；關掉"],over:["prep.","在…上方；結束"],
 under:["prep.","在…下面"],after:["prep.","在…之後"],before:["prep.","在…之前"],
 there:["adv.","那裡；there is / are＝有"],here:["adv.","這裡"],
 very:["adv.","非常（修飾形容詞／副詞）"],really:["adv.","真的；非常"],too:["adv.","也；太"],also:["adv.","也"],
 much:["det.","很多（不可數）"],many:["det.","很多（可數複數）"],some:["det.","一些"],any:["det.","任何；一些（否定／疑問）"],
 more:["det.","更多；更"],most:["det.","最多；最"],all:["det.","全部"],every:["det.","每一個"],each:["det.","每一個"],
 one:["num.","一"],two:["num.","二"],three:["num.","三"],four:["num.","四"],five:["num.","五"],six:["num.","六"],seven:["num.","七"],eight:["num.","八"],nine:["num.","九"],ten:["num.","十"],
 what:["pron.","什麼"],who:["pron.","誰"],where:["adv.","哪裡"],why:["adv.","為什麼"],how:["adv.","如何；多麼"],which:["pron.","哪一個"],
 good:["adj.","好的"],better:["adj.","更好的（good 的比較級）"],best:["adj.","最好的"],bad:["adj.","壞的"],worse:["adj.","更壞的"],worst:["adj.","最壞的"],
 big:["adj.","大的"],small:["adj.","小的"],happy:["adj.","快樂的"],sad:["adj.","難過的"],new:["adj.","新的"],old:["adj.","舊的；老的"],
 like:["v.","喜歡；（介係詞）像"],love:["v.","愛"],want:["v.","想要"],need:["v.","需要"],get:["v.","得到；變得"],make:["v.","做；使"],
 go:["v.","去"],come:["v.","來"],see:["v.","看見"],look:["v.","看"],watch:["v.","觀看"],play:["v.","玩；打（球）"],eat:["v.","吃"],drink:["v.","喝"],
 home:["n.","家；（副詞）回家"],school:["n.","學校"],friend:["n.","朋友"],day:["n.","天"],time:["n.","時間；次"],people:["n.","人們（person 的複數）"],
 yesterday:["adv.","昨天"],today:["adv.","今天"],tomorrow:["adv.","明天"],now:["adv.","現在"],ago:["adv.","…以前"],last:["adj.","上一個；最後的"],next:["adj.","下一個"],
 everyone:["pron.","每個人（當單數）"],everybody:["pron.","每個人（當單數）"],someone:["pron.","某人"],nobody:["pron.","沒有人"],something:["pron.","某事"],nothing:["pron.","沒有東西"],
 /* 寫作建議（gc-tips.js）會推薦的字，單字書沒收的 */
 delighted:["adj.","非常高興的"],thrilled:["adj.","興奮極了的"],upset:["adj.","難過的；不高興的"],exhausted:["adj.","筋疲力盡的"],
 starving:["adj.","餓壞了的"],huge:["adj.","巨大的"],boiling:["adj.","熱得要命的"],stunning:["adj.","美得驚人的"],
 fascinating:["adj.","非常有趣的；迷人的"],hilarious:["adj.","超好笑的"],terrified:["adj.","嚇壞了的"],challenging:["adj.","有挑戰性的"],
 brilliant:["adj.","非常聰明的；很棒的"],spotless:["adj.","一塵不染的"],filthy:["adj.","髒得要命的"],packed:["adj.","擠滿人的"],
 amazed:["adj.","非常驚訝的"],adorable:["adj.","超可愛的"],powerful:["adj.","強大的"],soaked:["adj.","濕透的"],
 stuffed:["adj.","吃得很飽的"],dull:["adj.","無聊的；乏味的"],extremely:["adv.","極度地；非常"],
};
const ctx = {BUILTIN_BOOKS:[]}; vm.createContext(ctx);
for (const f of ['jh7','jh8','jh9','gsat3','gsat4','gsat5','gsat6'])
  vm.runInContext(fs.readFileSync(path.join(ROOT,'vocab/data',f+'.js'),'utf8'), ctx);
const out = {};
for (const b of ctx.BUILTIN_BOOKS) for (const w of b.words){
  const k = String(w.w).toLowerCase().replace(/\s*\(.*?\)\s*/g,'').trim();
  if (!/^[a-z][a-z' -]*$/.test(k) || out[k]) continue;
  const zh = String(w.zh||'').split(/[；;]/).slice(0,2).join('；').slice(0,14);
  if (zh) out[k] = [String(w.pos||'').replace(/\s/g,''), zh];
}
for (const [k,v] of Object.entries(CORE)) out[k] = v;
const body = '/* 自動產生：node tools/build_gc_dict.mjs — 文法檢查點字看中文用；改 CORE 或單字書後重跑 */\nwindow.GC_DICT=' + JSON.stringify(out) + ';\n';
fs.writeFileSync(path.join(ROOT,'gc-dict.js'), body);
console.log('gc-dict.js', Object.keys(out).length, 'words', body.length, 'bytes');
