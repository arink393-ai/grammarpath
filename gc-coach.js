/* 文法檢查「一步一步改」Grammar Coach
   一次只看一個錯：把那個字標出來、說明這個字的中文意思、為什麼錯、正確和錯誤的例句；
   學生按「我知道了」才把那個字改好，再跳到下一個。
   依賴：GC（index.html 文法檢查：check / apply）、GC_DICT（gc-dict.js 點字看中文）、VF_SHEET（動詞三態題庫，可無）。 */
(function(root){
  'use strict';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const D=()=>root.GC_DICT||{};
  /* index.html 的 GC 是 top-level const，不在 window 上 */
  const gc=()=>typeof GC!=='undefined'?GC:root.GC;
  const states={};

  /* ---------- 字典：把 went / dogs / playing 還原成原形再查 ---------- */
  let IRR=null;
  function irr(){
    if(IRR) return IRR; IRR={v2:{},v3:{},ing:{},row:{}};
    const rows=typeof VF_SHEET!=='undefined'?VF_SHEET:[];
    rows.forEach(r=>{ const b=r[0]; IRR.row[b]=r; if(r[2]!==b) IRR.v2[r[2]]=b; r[3].split('/').forEach(x=>{ if(x!==b) IRR.v3[x]=b; }); if(r[4]) IRR.ing[r[4]]=b; });
    return IRR;
  }
  const PLURAL_IRR={children:'child',men:'man',women:'woman',feet:'foot',teeth:'tooth',mice:'mouse',people:'person',knives:'knife',leaves:'leaf'};
  function lemma(word){
    const w=String(word).toLowerCase().replace(/[’']s$/,''), d=D(), I=irr();
    if(d[w]) return {base:w,form:''};
    if(I.v2[w]&&I.v3[w]&&d[I.v2[w]]) return {base:I.v2[w],form:'過去式／過去分詞'};
    if(I.v2[w]&&d[I.v2[w]]) return {base:I.v2[w],form:'過去式'};
    if(I.v3[w]&&d[I.v3[w]]) return {base:I.v3[w],form:'過去分詞'};
    if(I.ing[w]&&d[I.ing[w]]) return {base:I.ing[w],form:'現在分詞（-ing）'};
    if(PLURAL_IRR[w]) return {base:PLURAL_IRR[w],form:'複數'};
    const tries=[
      [/ies$/,'y','加 s（複數或第三人稱單數）'],[/es$/,'','加 s（複數或第三人稱單數）'],[/s$/,'','加 s（複數或第三人稱單數）'],
      [/ied$/,'y','過去式'],[/([b-df-hj-np-tv-z])\1ed$/,'$1','過去式'],[/ed$/,'e','過去式'],[/ed$/,'','過去式'],
      [/([b-df-hj-np-tv-z])\1ing$/,'$1','現在分詞（-ing）'],[/ying$/,'ie','現在分詞（-ing）'],[/ing$/,'e','現在分詞（-ing）'],[/ing$/,'','現在分詞（-ing）'],
      [/er$/,'','比較級'],[/ier$/,'y','比較級'],[/est$/,'','最高級'],[/iest$/,'y','最高級'],[/ly$/,'','副詞（-ly）']];
    for(const [re,rep,form] of tries){ if(!re.test(w)) continue; const b=w.replace(re,rep); if(b&&b!==w&&d[b]) return {base:b,form}; }
    return null;
  }
  const POS={'n.':'名詞','v.':'動詞','adj.':'形容詞','adv.':'副詞','prep.':'介係詞','pron.':'代名詞','conj.':'連接詞','art.':'冠詞','det.':'限定詞','aux.':'助動詞','num.':'數字','int.':'感嘆詞'};
  const posZh=p=>String(p||'').split('/').map(x=>POS[x.endsWith('.')?x:x+'.']||'').filter(Boolean).join('／');
  function gloss(word){
    const L=lemma(word); if(!L) return null; const e=D()[L.base]; if(!e) return null;
    let form=L.form; if(/^加 s/.test(form)){ const p=String(e[0]); if(/^n\./.test(p)&&!/v\./.test(p)) form='複數'; else if(/^v\./.test(p)&&!/n\./.test(p)) form='第三人稱單數（加 s）'; }
    return {word:String(word), base:L.base, form, pos:posZh(e[0]), zh:e[1]};
  }
  function glossHTML(word,tone){
    const g=gloss(word), cls=tone?' '+tone:'', full=CONTR[word]||CONTR[String(word).toLowerCase()];
    if(full) return `<div class="gcc-gl${cls}"><b>${esc(word)}</b><button type="button" class="gcc-say" data-say="${esc(word)}" aria-label="念 ${esc(word)}">🔊</button><span class="gcc-gl-zh">＝ <b>${esc(full)}</b> 的縮寫${(()=>{ const z=full.split(' ').map(x=>gloss(x)).filter(Boolean).map(x=>x.zh.split('；')[0]); return z.length?'（'+esc(z.join(' ＋ '))+'）':''; })()}</span></div>`;
    if(!g) return `<div class="gcc-gl${cls}"><b>${esc(word)}</b><span class="gcc-gl-zh">（這個字字典裡查不到，可能是人名、地名或拼錯）</span></div>`;
    const lower=String(word).toLowerCase();
    const head=g.form&&g.base!==lower?`<b>${esc(word)}</b> 是 <b>${esc(g.base)}</b> 的${esc(g.form)}`:`<b>${esc(word)}</b>`;
    return `<div class="gcc-gl${cls}">${head}<button type="button" class="gcc-say" data-say="${esc(word)}" aria-label="念 ${esc(word)}">🔊</button><span class="gcc-gl-zh">${g.pos?`<i>${esc(g.pos)}</i>`:''}${esc(g.zh)}</span></div>`;
  }

  /* ---------- 念單字：先用網站的真人 MP3，沒有就用瀏覽器語音 ---------- */
  let audio=null;
  function say(word){
    const w=String(word).toLowerCase().trim(), slug=w.replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
    const tts=()=>{ try{ const u=new SpeechSynthesisUtterance(word); u.lang='en-US'; u.rate=.85; speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){} };
    if(!slug){ tts(); return; }
    try{ if(audio) audio.pause(); audio=new Audio('vocab/audio/'+(/^[a-z]/.test(slug)?slug[0]:'_')+'/'+slug+'.mp3'); audio.onerror=tts; audio.play().catch(tts); }catch(e){ tts(); }
  }

  /* ---------- 找出這次要教的錯 ---------- */
  function issuesOf(text){
    const G=gc(); if(!G||!text.trim()) return [];
    return G.check(text,{}).filter(it=>{
      if(it.shared&&(it.kind==='tone'||it.kind==='idiom'||it.ruleID==='let-me-know')) return false;
      if(it.cat==='重複字'||it.cat==='句尾標點') return true;
      return it.fix!==undefined&&it.j>it.i;
    });
  }
  const keyOf=it=>[it.cat,it.snip,it.fix].join('\u0001');
  function pending(st,text){
    const seen={}, out=[];
    for(const it of issuesOf(text)){ const k=keyOf(it), n=seen[k]=(seen[k]||0)+1; if(!st.skipped.has(k+'#'+n)) out.push(Object.assign(it,{_key:k+'#'+n})); }
    return out;
  }

  /* 只標出真正要改的那個字：She have → She has 只標 have */
  function wordDiff(a,b){
    const ta=a.split(/(\s+)/), tb=b.split(/(\s+)/);
    let p=0; while(p<ta.length&&p<tb.length&&ta[p]===tb[p]) p++;
    let s=0; while(s<ta.length-p&&s<tb.length-p&&ta[ta.length-1-s]===tb[tb.length-1-s]) s++;
    return {off:ta.slice(0,p).join('').length, from:ta.slice(p,ta.length-s).join(''), to:tb.slice(p,tb.length-s).join('')};
  }
  function focusOf(it,text){
    if(it.cat==='句尾標點') return {i:text.length,j:text.length,from:'',to:'.'};
    if(it.cat==='重複字') return {i:it.i,j:it.j,from:it.snip,to:''};
    const d=wordDiff(it.snip,it.fix);
    if(!d.from.trim()&&!d.to.trim()&&d.from===d.to) return {i:it.i,j:it.j,from:it.snip,to:it.fix};
    if(!d.from) return {i:it.i,j:it.j,from:'',to:d.to,ins:true};
    return {i:it.i+d.off,j:it.i+d.off+d.from.length,from:d.from,to:d.to};
  }
  function sentenceOf(text,i,j){
    let a=i; while(a>0&&!/[.!?\n]/.test(text[a-1])) a--;
    while(a<text.length&&/\s/.test(text[a])&&a<i) a++;
    let b=Math.max(j,i); while(b<text.length&&!/[.!?\n]/.test(text[b])) b++;
    while(b<text.length&&/[.!?"')\]]/.test(text[b])) b++;
    return [a,b];
  }
  const wordAt=(text,pos,dir)=>{ const m=dir<0?text.slice(0,pos).match(/([A-Za-z']+)[^A-Za-z']*$/):text.slice(pos).match(/^[^A-Za-z']*([A-Za-z']+)/); return m?m[1]:''; };

  /* ---------- 為什麼錯：依照錯誤種類，用這一句裡的字來講 ---------- */
  const EX={
    '拼字／縮寫':['I don\'t like it. My friend is here.','I dont like it. My freind is here.'],
    '大寫 I':['My sister and I went home.','My sister and i went home.'],
    'a / an':['an apple, an hour, a university','a apple, a hour, an university'],
    'be＋動詞':['He is going home. ／ He goes home.','He is go home.'],
    '第三人稱單數加 s':['She likes cats. He watches TV.','She like cats. He watch TV.'],
    'there is／are':['There is a cat. There are many cats.','There is many cats.'],
    'much／many':['many books, much water','much books, many water'],
    '重複字':['I like the cat.','I like the the cat.'],
    '空格':['I like dogs.','I  like dogs.'],
    '標點':['Hi, Tom. How are you?','Hi ,Tom . How are you ?'],
    '句首大寫':['My dog is cute. It likes me.','my dog is cute. it likes me.'],
    '句尾標點':['I like music.','I like music'],
    '過去式':['Yesterday I went to the park and played ball.','Yesterday I go to the park and play ball.'],
    '完成式 V3':['I have eaten lunch. She has gone home.','I have ate lunch. She has went home.'],
    '被動 V3':['The letter was written by Amy.','The letter was wrote by Amy.'],
    '助動詞＋原形':['He didn\'t go. Can she swim? Does he like it?','He didn\'t went. Can she swims? Does he likes it?'],
    'to＋原形':['I wanted to go home.','I wanted to went home.'],
    '名詞複數':['I have two cats and many books.','I have two cat and many book.'],
    'very＋動詞':['I really like it. ／ I like it very much.','I very like it.'],
    'listen to':['I listen to music every day.','I listen music every day.'],
    '不加 to':['Let\'s go home. I went there.','Let\'s go to home. I went to there.'],
    '比較級重複':['This one is better.','This one is more better.'],
    '-ed／-ing 形容詞':['I am interested in science. Science is interesting.','I am interesting in science.'],
    agree:['I agree with you.','I am agree with you.'],discuss:['We discussed the plan.','We discussed about the plan.'],
    'look-forward':['I look forward to hearing from you.','I look forward to hear from you.'],
    'have-plural':['They have a dog.','They has a dog.'],'has-singular':['She has a dog.','She have a dog.'],
    doesnt:['He doesn\'t like milk.','He don\'t like milk.'],'didnt-go':['I didn\'t go.','I didn\'t went.'],
    'a-university':['a university','an university'],'an-hour':['an hour','a hour'],'depend-on':['It depends on you.','It depends of you.'],
    information:['some information','some informations'],advice:['a piece of advice','advices'],
    receive:['receive','recieve'],the:['the','teh'],'capital-i':['My friend and I','My friend and i'],
    'light-on':['Please turn on the light.','Please open the light.'],photo:['Let\'s take a photo.','Let\'s make a photo.'],
    'heavy-rain':['heavy rain','big rain'],'make-decision':['make a decision','do a decision'],
    '主詞＋be 動詞':['I am. You are. He is. They were.','I is. You was. He are. They was.'],
    '少了 be 動詞':['I am very happy. She is tired. I am reading.','I very happy. She tired. I reading.'],
    '多餘的 be 動詞':['I agree with you. I go to school every day.','I am agree with you. I am go to school every day.'],
    '連接詞重複':['Although it rained, we went out. ／ Because I was tired, I slept.','Although it rained, but we went out. ／ Because I was tired, so I slept.'],
    '動詞＋to V':['I want to go. I like to play (playing) games.','I want go. I like play games.'],
    '動詞＋V-ing':['I enjoy swimming. I look forward to seeing you.','I enjoy to swim. I look forward to see you.'],
    '使役動詞':['Mom made me clean my room. I saw him cross the street.','Mom made me to clean my room. I saw him to cross the street.'],
    '不可數名詞':['some information, a lot of homework','some informations, a lot of homeworks'],
    '多餘的介係詞':['We discussed the plan.','We discussed about the plan.'],
    '主詞動詞一致':['People are friendly. My brother and my sister like pandas.','People is friendly. My brother and my sister likes pandas.'],
    '比較級':['He is taller than me. She is the tallest. It is better.','He is more tall than me. She is the most tall. It is gooder.'],
    '名詞單複數':['every student, each day','every students, each days'],
    '代名詞主格／受格':['She is my sister. He and I are friends. I saw her.','Her is my sister. Me and him are friends. I saw she.'],
    'this／these':['this book, these books, Those are my friends.','this books, Those is my friends.'],
    '不規則動詞':['I went home. She taught us.','I goed home. She teached us.'],
    'used to':['I used to play the piano.','I use to play the piano.'],
    '假設語氣':['If I were you, I would go. I wish I could fly.','If I was you, I would go. I wish I can fly.'],
    '條件句時態':['If it rains, I will stay home.','If it will rain, I will stay home.'],
    'for／since':['for three years, since 2020','since three years, for 2020'],
    '過去時間':['two days ago, last night','before two days, yesterday night'],
    '時間介係詞':['on Monday, in May, at 3 o\'clock, next week','at Monday, on May, in 3 o\'clock, in next week'],
    '介係詞':['arrive in Taipei, agree with you, at home','arrive to Taipei, agree you, in home'],
    '不及物動詞':['The accident happened last night.','The accident was happened last night.'],
    '連接詞':['because I missed the bus ／ neither A nor B','because of I missed the bus ／ neither A or B'],
    '搭配詞':['make a mistake, do homework, take a photo, turn on the light, take medicine, lend me','do a mistake, make homework, make a photo, open the light, eat medicine, borrow me'],
    '冠詞':['I am a student. I play basketball.','I am student. I play the basketball.'],
    'so／such':['such a cold day, so many people','a so cold day, such many people'],
    enough:['old enough, too tired','enough old, too much tired'],
    '間接問句':['Tell me where the station is.','Tell me where is the station.'],
    '問句順序':['What do you want? Where is she?','What you want? Where she is?'],
    '形容詞／副詞':['She sings beautifully. The soup tastes good.','She sings beautiful. The soup tastes well.'],
    '所有格':['This is my book. This book is mine.','This is me book. This book is my.'],
    '雙重否定':['I don\'t have anything. I never lie.','I don\'t have nothing. I don\'t never lie.'],
    '否定句':['I don\'t like it. He wasn\'t here.','I no like it. He no was here.'],
    '關係代名詞':['the man who lives next door','the man which lives next door'],
    'to V':['I came here to study. I know how to swim.','I came here for study. I know how swim.'],
    '少了主詞':['It is important to rest. I find it hard to sleep.','Is important to rest. I find hard to sleep.'],
    '片語動詞':['Turn it off. Pick them up.','Turn off it. Pick up them.'],
    '動詞用法':['He told me. He explained the rule to me.','He said me. He explained me the rule.'],
    '字序':['I like pizza very much.','I like very much pizza.'],
    '專有名詞大寫':['We study English on Monday in Taiwan.','We study english on monday in taiwan.']
  };
  const CONTR={"don't":'do not',"doesn't":'does not',"didn't":'did not',"can't":'cannot',"won't":'will not',"isn't":'is not',"aren't":'are not',"wasn't":'was not',"weren't":'were not',"haven't":'have not',"hasn't":'has not',"wouldn't":'would not',"couldn't":'could not',"shouldn't":'should not',"I'm":'I am',"I've":'I have',"you're":'you are',"they're":'they are',"that's":'that is',"what's":'what is'};
  function letterDiff(a,b){
    /* 用最長共同子序列把拼錯／正確的字母對齊，標出不一樣的字母 */
    const n=a.length,m=b.length,L=Array.from({length:n+1},()=>new Array(m+1).fill(0));
    for(let x=n-1;x>=0;x--) for(let y=m-1;y>=0;y--) L[x][y]=a[x].toLowerCase()===b[y].toLowerCase()?L[x+1][y+1]+1:Math.max(L[x+1][y],L[x][y+1]);
    const keepA=new Set(),keepB=new Set(); let x=0,y=0; while(x<n&&y<m){ if(a[x].toLowerCase()===b[y].toLowerCase()){ keepA.add(x); keepB.add(y); x++; y++; } else if(L[x+1][y]>=L[x][y+1]) x++; else y++; }
    const row=(s,keep,cls)=>[...s].map((c,k)=>`<span class="${keep.has(k)?'':cls}">${esc(c)}</span>`).join('');
    return `<div class="gcc-spell"><div><em>✗</em>${row(a,keepA,'x')}</div><div><em>✓</em>${row(b,keepB,'y')}</div></div>`;
  }
  function threeForms(base){ const r=irr().row[base]; return r?`<span class="gcc-forms">${esc(r[0])} → ${esc(r[2])} → <b>${esc(r[3])}</b></span>`:''; }
  function pluralRule(sing,pl){
    if(PLURAL_IRR[pl]) return `${esc(sing)} 的複數是不規則的 <b>${esc(pl)}</b>，要背起來。`;
    if(/ies$/.test(pl)&&/y$/.test(sing)) return '字尾是「子音＋y」：把 y 改成 i 再加 <b>es</b>。';
    if(/ves$/.test(pl)) return '字尾是 f／fe：改成 <b>ves</b>。';
    if(/es$/.test(pl)&&!/es$/.test(sing+'s')) return '字尾是 s、x、sh、ch、o：加 <b>es</b>。';
    return '一般名詞直接加 <b>s</b>。';
  }
  const SHARED_AS={'capital-i':'大寫 I','has-singular':'第三人稱單數加 s','didnt-go':'助動詞＋原形','doesnt':'助動詞＋原形','a-university':'a / an','an-hour':'a / an','the':'拼字／縮寫','receive':'拼字／縮寫'};
  const catOf=it=>it.shared&&SHARED_AS[it.ruleID]||it.cat;
  function why(it,f,text){
    const from=f.from.trim(), to=f.to.trim(), F=`<b class="x">${esc(from)}</b>`, T=`<b class="y">${esc(to)}</b>`;
    const prev=wordAt(text,f.i,-1), next=wordAt(text,f.j,1), lowNext=next.toLowerCase();
    const mark=(it.msg.match(/「([^」]+)」/)||[])[1]||'';
    if(it.ruleID==='doesnt') return `主詞 <b>${esc(prev)}</b> 是第三人稱單數（he、she、it），否定要用 <b>doesn't</b>（does not），不是 don't。保留原本「不」的意思。`;
    switch(catOf(it)){
      case '拼字／縮寫':
        if(/'/.test(to)) return `「${esc(from)}」少了撇號 <b>'</b>。${T} 是 <b>${esc(CONTR[to]||CONTR[to.toLowerCase()]||'')}</b> 的縮寫，撇號 ' 放在省略字母的地方。`;
        return `「${esc(from)}」不是英文單字，正確的拼法是 ${T}。紅色是拼錯的字母，綠色是正確的字母：${letterDiff(from,to)}`;
      case '大寫 I': return `英文的「我」不管在句子的哪個位置，一定都寫成大寫 ${T}。小寫 i 只是一個字母。`;
      case 'a / an': {
        const vowel=/^an$/i.test(to); let extra='';
        if(vowel&&/^h/i.test(next)) extra=`（${esc(next)} 的 h 不發音，唸起來從母音開始）`;
        if(!vowel&&/^(u|eu)/i.test(next)) extra=`（${esc(next)} 開頭唸 /ju/，是子音 y 的音）`;
        if(!vowel&&/^one/i.test(next)) extra=`（${esc(next)} 開頭唸 /w/，是子音）`;
        return `要看後面那個字 <b>${esc(next)}</b> 開頭<b>唸起來</b>的音，不是看字母：${vowel?'唸起來是母音（a、e、i、o、u 的音），用 <b>an</b>':'唸起來是子音，用 <b>a</b>'}${extra}。`;
      }
      case 'be＋動詞': return `一個句子只需要一個主要動詞。<b>${esc(prev)}</b> 已經是 be 動詞，後面不能再直接放原形動詞 ${F}。<br>・如果是「<b>正在</b>做」→ 改成 <b>${esc(prev)} ${esc(to)}</b>（進行式）<br>・如果是「平常會做」→ 把 <b>${esc(prev)}</b> 刪掉，動詞照主詞變化。`;
      case '第三人稱單數加 s': {
        const subj=(it.msg.match(/主詞是 ([^（]+)（/)||[])[1]||prev;
        const rule=to==='has'?'have 比較特別，要變成 <b>has</b>。':/ies$/.test(to)?'字尾是「子音＋y」：把 y 改成 i 再加 <b>es</b>。':/es$/.test(to)?'字尾是 s、sh、ch、x、o：加 <b>es</b>。':'一般動詞直接加 <b>s</b>。';
        return `主詞 <b>${esc(subj)}</b> 是「第三人稱單數」（he、she、it，或<b>一個</b>人、<b>一樣</b>東西），現在式的動詞要加 s：${F} → ${T}。${rule}`;
      }
      case 'there is／are': {
        const after=text.slice(it.j).trim().split(/\s+/).slice(0,2).join(' ');
        return /are/i.test(to)?`there is／are 要看<b>後面的名詞</b>。後面是「<b>${esc(after)}</b>」，不只一個，所以用 <b>there are</b>。`:`there is／are 要看<b>後面的名詞</b>。後面是「<b>${esc(after)}</b>」，只有一個，所以用 <b>there is</b>。`;
      }
      case 'much／many': return /many/i.test(to)?`<b>${esc(next)}</b> 可以一個一個數，而且是複數，「很多」要用 <b>many</b>。much 只能用在不能數的東西（water、money、time）。`:`<b>${esc(next)}</b> 不能一個一個數，「很多」要用 <b>much</b>（或 a lot of）。many 要接可數的複數名詞（many books）。`;
      case '重複字': return `「${esc(from)}」連續寫了兩次，刪掉一個就好。`;
      case '空格': return '兩個字中間只要空<b>一格</b>，多出來的空格要刪掉。';
      case '標點': return /^,\S/.test(it.snip)?'逗號 <b>,</b> 後面要先空一格，再寫下一個字。':'標點符號（<b>, . ! ?</b>）要緊貼在前一個字的後面，前面不能空格。';
      case '句首大寫': return `每個句子的第一個字母都要大寫：${F} → ${T}。`;
      case '句尾標點': return '英文句子寫完要加標點：一般句子加句號 <b>.</b>，問句加 <b>?</b>，驚嘆加 <b>!</b>。';
      case '過去式': {
        const b=lemma(from)?.base||from.toLowerCase(), isIrr=!!irr().row[b];
        return `句子裡有「<b>${esc(mark)}</b>」，說的是<b>已經發生過的事</b>，動詞要用過去式：${F} → ${T}。`+(isIrr?`<br>${esc(b)} 是不規則動詞，過去式要背起來：${threeForms(b)}`:`<br>${esc(b)} 是規則動詞：${/ied$/.test(to)?'子音＋y → 去 y 加 <b>ied</b>':/(.)\1ed$/.test(to)?'短母音＋一個子音 → 重複字尾再加 <b>ed</b>':/e$/.test(b)?'字尾是 e → 只加 <b>d</b>':'直接加 <b>ed</b>'}。`);
      }
      case '完成式 V3': {
        const b=lemma(to)?.base||'';
        return `<b>${esc(prev)}</b> 是完成式（已經…、…過），後面要接<b>過去分詞 V3</b>，不是${irr().v2[from.toLowerCase()]?'過去式 V2':'原形 V1'} ${F}。<br>${esc(b)} 的三態：${threeForms(b)} ← 用第三個 ${T}`;
      }
      case '被動 V3': {
        const b=lemma(to)?.base||'';
        return `這句是「<b>被</b>…」的意思（被動語態），公式是 <b>be 動詞＋過去分詞 V3</b>，所以 ${F} 要改成 ${T}。`+(irr().row[b]?`<br>${esc(b)} 的三態：${threeForms(b)} ← 用第三個`:'');
      }
      case '助動詞＋原形': {
        const aux=(it.msg.match(/助動詞 (\S+)/)||[])[1]||prev;
        const add=/^did/i.test(aux)?`「過去」已經由 <b>${esc(aux)}</b> 表示了，動詞不用再變過去式。`:/^does/i.test(aux)?`「加 s」的工作已經由 <b>${esc(aux)}</b> 做了，動詞不用再加 s。`:'';
        return `<b>${esc(aux)}</b> 是助動詞，後面的動詞一律用<b>原形</b>。${add}${F} → ${T}`;
      }
      case 'to＋原形': return `<b>to</b> 後面接動詞時要用<b>原形</b>（to＋原形動詞）。前面的動詞已經是過去式就夠了，to 後面不跟著變：${F} → ${T}。`;
      case '名詞複數': {
        if(/^one of/.test(it.msg)) return `「<b>one of</b>＋複數名詞」是「…<b>之中</b>的一個」，既然是從好幾個裡面挑一個，後面的名詞要用複數：${F} → ${T}。${pluralRule(from.toLowerCase(),to.toLowerCase())}`;
        if(/的複數是|複數和單數一樣|本身就是複數/.test(it.msg)) return esc(it.msg)+'<br>'+pluralRule(to.toLowerCase().replace(/(ies|es|s)$/,''),to.toLowerCase());
        const q=(it.msg.match(/^(.+?) 後面的名詞要用複數/)||[])[1]||prev;
        return `前面有 <b>${esc(q)}</b>，表示不只一個，名詞要變複數：${F} → ${T}。${pluralRule(from.toLowerCase(),to.toLowerCase())}`;
      }
      case 'very＋動詞': return `<b>very</b>（非常）只能修飾形容詞或副詞（very good、very fast），不能直接放在動詞 <b>${esc(next)}</b> 前面。想說「很喜歡」可以說 <b>I really like it.</b> 或 <b>I like it very much.</b>`;
      case 'listen to': return `<b>listen</b> 只是「聽」這個動作。後面要接「聽什麼」的時候，中間一定要有 <b>to</b>：listen <b>to</b> music、listen <b>to</b> me。`;
      case '不加 to': { const place=(it.snip.match(/(home|there|here)$/i)||[])[1]||''; return `<b>${esc(place)}</b> 本身就有「到那裡／到這裡／回家」的意思，前面不用再加 <b>to</b>：go home、go there、come here。`; }
      case '比較級重複': return `<b>${esc(it.fix)}</b> 本身就已經是比較級／最高級了，前面再加 <b>${esc(from)}</b> 就重複了，刪掉 ${esc(from)}。`;
      case '-ed／-ing 形容詞': return `<b>-ed</b> 說的是「<b>人</b>的感覺」：I am interested（我感到有興趣）。<b>-ing</b> 說的是「讓人有這種感覺的<b>事物</b>」：The book is interesting（這本書很有趣）。這裡說的是人的感覺，用 ${T}。`;
    }
    return esc(it.msg);
  }
  const CAT_ZH={'第三人稱單數加 s':'主詞動詞一致','he／she／it':'主詞動詞一致'};
  function changeHTML(f){
    const show=s=>esc(s).replace(/ /g,'<span class="gcc-sp">␣</span>');
    if(f.ins) return `在 <b>${esc(wordAt(f.src,f.j,-1))}</b> 後面加上 <b class="y">${esc(f.to.trim())}</b>`;
    if(!f.to.trim()&&f.from.trim()) return `刪掉 <s class="x">${esc(f.from.trim())}</s>`;
    if(!f.from&&f.to) return `在句尾加上 <b class="y">${esc(f.to)}</b>`;
    if(!f.from.trim()||!f.to.trim()) return `<s class="x">${show(f.from)}</s><span class="gcc-arrow">→</span><b class="y">${show(f.to)||'（刪掉）'}</b>`;
    return `<s class="x">${esc(f.from)}</s><span class="gcc-arrow">→</span><b class="y">${esc(f.to)}</b>`;
  }

  /* ---------- 畫面 ---------- */
  function sentenceHTML(text,a,b,st,f,list){
    const parts=[], re=/[A-Za-z']+|\s+|[^A-Za-z'\s]+/g; let m; const s=text.slice(a,b);
    while((m=re.exec(s))){
      const i=a+m.index, j=i+m[0].length, tok=m[0];
      if(/^\s+$/.test(tok)){ const cur=f.i<j&&i<f.j; parts.push(cur?`<span class="gcc-ws cur">${tok.replace(/ /g,'␣')}</span>`:esc(tok)); continue; }
      let cls='';
      if(f.i<j&&i<f.j) cls='cur';
      else if(st.fixed.some(r=>r[0]<j&&i<r[1])) cls='ok';
      else if(list.some(it=>it!==st.cur&&it.i<j&&i<it.j)) cls='bad';
      if(/^[A-Za-z']+$/.test(tok)) parts.push(`<button type="button" class="gcc-w ${cls}" data-w="${esc(tok)}">${esc(tok)}</button>`);
      else parts.push(`<span class="gcc-p ${cls}">${esc(tok)}</span>`);
    }
    if(f.i===f.j&&f.i>=b) parts.push('<span class="gcc-p cur gcc-slot">＿</span>');
    return parts.join('');
  }
  function render(st){
    const box=document.getElementById(st.boxId), ta=document.getElementById(st.taId); if(!box||!ta) return;
    const text=ta.value, list=pending(st,text);
    if(!list.length){ renderDone(st,box,text); return; }
    const it=st.cur=list[0], f=Object.assign(focusOf(it,text),{src:text}), [a,b]=sentenceOf(text,f.i,f.j);
    const total=st.fixedLog.length+st.skipCount+list.length, step=st.fixedLog.length+st.skipCount+1;
    const ex=EX[it.ruleID]||EX[catOf(it)];
    const words=[...new Set([f.from,f.to].join(' ').match(/[A-Za-z']+/g)||[])];
    const capOnly=/^[A-Za-z]$/.test(f.from.trim())&&f.from.toLowerCase()===f.to.toLowerCase();
    const glossWords=capOnly?[wordAt(text,f.i,1)||f.to]:it.cat==='拼字／縮寫'?(f.to.match(/[A-Za-z']+/g)||[]):words.filter(w=>w.length>1||/^(a|i)$/i.test(w));
    const mean=glossWords.length?`<div class="gcc-sec"><h4>📖 這個字是什麼意思</h4>${glossWords.map(w=>glossHTML(w,(f.to.match(/[A-Za-z']+/g)||[]).includes(w)?'y':'x')).join('')}</div>`:'';
    const warn=it.blocked?'<p class="gcc-warn">⚠️ 這一處可能會改到數字、否定或原本的意思，請自己在上面的框框裡修改，改完按「我知道了」。</p>':it.requiresConfirmation&&it.meaningWarning?`<p class="gcc-warn">⚠️ ${esc(it.meaningWarning)}</p>`:'';
    const toWord=f.to.trim();
    const short=esc(toWord.length>18?toWord.slice(0,18)+'…':toWord);
    const okLabel=it.blocked?'我知道了（我自己改）':!toWord?'我知道了，幫我刪掉':(f.ins||!f.from)?`我知道了，加上「${short}」`:`我知道了，改成「${short}」`;
    box.innerHTML=`<section class="gcc" aria-label="一步一步改">
      <div class="gcc-top"><b>🐾 一步一步改</b><span class="gcc-step">第 ${step} 個／共 ${total} 個</span><button type="button" class="gcc-x" data-act="close" aria-label="關閉一步一步改">✕</button></div>
      <div class="gcc-bar"><i style="width:${Math.round((step-1)/total*100)}%"></i></div>
      <div class="gcc-sent" aria-label="正在修改的句子">${sentenceHTML(text,a,b,st,f,list)}</div>
      <p class="gcc-hint">黃色是現在要改的字；點任何一個字可以看中文、聽發音。</p>
      <div class="gcc-gloss" aria-live="polite">${st.gloss?glossHTML(st.gloss):''}</div>
      <div class="gcc-card">
        <div class="gcc-cat">${esc(CAT_ZH[catOf(it)]||catOf(it)||'文法')}</div>
        <div class="gcc-change">${changeHTML(f)}</div>
        ${mean}
        <div class="gcc-sec"><h4>🤔 為什麼錯？</h4><p class="gcc-why">${why(it,f,text)}</p></div>
        ${ex?`<div class="gcc-ex"><div><em class="y">✓ 正確</em>${esc(ex[0])}</div><div><em class="x">✗ 錯誤</em>${esc(ex[1])}</div></div>`:''}
        ${warn}
        <div class="gcc-acts"><button type="button" class="btn btn-primary gcc-ok" data-act="ok">✓ ${okLabel}</button><button type="button" class="btn btn-ghost" data-act="skip">先跳過</button></div>
      </div>
    </section>`;
    wire(st,box);
    if(st.focusNext){ st.focusNext=false; box.querySelector('.gcc-ok')?.focus({preventScroll:true}); }
  }
  function renderDone(st,box,text){
    st.cur=null;
    const n=st.fixedLog.length, cats={};
    st.fixedLog.forEach(x=>{ cats[x.cat]=(cats[x.cat]||0)+1; });
    const learned=Object.entries(cats).map(([c,k])=>`<span class="gcc-chip">${esc(c)}${k>1?` ×${k}`:''}</span>`).join('');
    const log=st.fixedLog.slice(-12).map(x=>`<li>${x.from.trim()?`<s class="x">${esc(x.from.trim())}</s> → `:''}<b class="y">${esc(x.to.trim()||'（刪掉）')}</b></li>`).join('');
    box.innerHTML=`<section class="gcc gcc-done" aria-label="一步一步改完成">
      <div class="gcc-top"><b>${n?'🎉 全部改好了！':'👍 沒有找到要改的地方'}</b><button type="button" class="gcc-x" data-act="close" aria-label="關閉">✕</button></div>
      ${n?`<p>你一個字一個字改了 <b>${n}</b> 處${st.skipCount?`，跳過 ${st.skipCount} 處`:''}。今天練到的規則：</p><div class="gcc-chips">${learned}</div><ul class="gcc-log">${log}</ul>`:`<p>${st.skipCount?`剩下的 ${st.skipCount} 處你選擇跳過。`:''}目前的規則沒有抓到錯誤，但不代表全部正確，記得自己再讀一次。</p>`}
      ${tipsHTML(st,text)}
      <div class="gcc-acts">${st.skipCount?'<button type="button" class="btn btn-ghost" data-act="again">看剛剛跳過的</button>':''}<button type="button" class="btn btn-primary" data-act="close">完成</button></div>
    </section>`;
    wire(st,box);
  }

  /* ---------- 文法改完 → 寫得更好的建議（gc-tips.js） ---------- */
  function tipsOf(st,text){
    const T=root.GCTips; if(!T) return [];
    let all=[]; try{ all=T.suggest(text); }catch(e){ return []; }
    return all.filter(t=>!st.tipSeen.has(t.key));
  }
  function tipsHTML(st,text){
    if(!root.GCTips) return '';
    const all=st.tips=tipsOf(st,text), shown=st.tipsAll?all:all.slice(0,3), more=all.length-shown.length;
    const used=st.tipLog.length?`<p class="gcc-tip-used">✓ 已採用 ${st.tipLog.length} 個建議</p>`:'';
    if(!all.length) return `<div class="gcc-tips">${used}<p class="gcc-tip-none">✨ 寫作建議：目前沒有發現可以再加強的地方，寫得很好！</p></div>`;
    const card=(t,k)=>{
      const words=(t.words||[]).filter(w=>gloss(w));
      const btns=(t.labels||[]).map((l,n)=>t.caret!==undefined?`<button type="button" class="btn btn-ghost gcc-tip-go" data-tip="${k}" data-caret="1">${esc(l)}</button>`:`<button type="button" class="btn btn-primary gcc-tip-go" data-tip="${k}" data-c="${n}">✓ ${esc(l)}</button>`).join('');
      return `<article class="gcc-tip">
        <div class="gcc-tip-head"><span class="gcc-cat">${esc(t.tag)}</span><b>${esc(t.title)}</b></div>
        <div class="gcc-tip-q">${t.quote}</div>
        <p class="gcc-why">${t.tip}</p>
        ${t.after?`<div class="gcc-ex gcc-tip-ex"><div><em>${t.example?'例如':'原本'}</em>${esc(t.before||'')}</div><div><em class="y">${t.example?'改成':'更好'}</em>${esc(t.after)}</div></div>`:''}
        ${words.length?`<div class="gcc-tip-gl">${words.map(w=>glossHTML(w,'y')).join('')}</div>`:''}
        <div class="gcc-acts">${btns}<button type="button" class="btn btn-ghost" data-tipok="${k}">${btns?'不用了':'我知道了'}</button></div>
      </article>`;
    };
    return `<div class="gcc-tips">
      <h4 class="gcc-tips-h">✨ 想寫得更好？</h4>
      <p class="gcc-tips-sub">文法已經沒問題了。下面是讓句子更通順、更生動的建議，不是錯誤，<b>用不用由你決定</b>。</p>
      ${used}${shown.map(card).join('')}
      ${more>0?`<button type="button" class="btn btn-ghost gcc-tip-more" data-act="tipsmore">再看 ${more} 個建議</button>`:''}
    </div>`;
  }
  function tipAct(st,k,n,caret){
    const ta=document.getElementById(st.taId), t=(st.tips||[])[k]; if(!ta||!t) return;
    st.tipSeen.add(t.key);
    if(caret){
      render(st);
      const pos=Math.min(t.caret,ta.value.length);
      try{ ta.focus({preventScroll:false}); ta.setSelectionRange(pos,pos); }catch(e){}
      try{ toast(t.key==='things'?'把 things 改成具體的東西吧':'在句尾加上 because ＋ 原因'); }catch(e){}
      return;
    }
    const next=root.GCTips.apply(ta.value,t,n);
    if(next===null||next===ta.value){ render(st); return; }
    st.tipLog.push({tag:t.tag,title:t.title});
    setText(st,ta,next);
    render(st);
    try{ toast('✨ 已套用：'+t.title); }catch(e){}
  }
  function wire(st,box){
    box.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(st,b.dataset.act));
    box.querySelectorAll('.gcc-w').forEach(b=>b.onclick=()=>{ st.gloss=b.dataset.w; const g=box.querySelector('.gcc-gloss'); if(g) g.innerHTML=glossHTML(st.gloss); wire(st,box); say(st.gloss); });
    box.querySelectorAll('.gcc-say').forEach(b=>b.onclick=e=>{ e.stopPropagation(); say(b.dataset.say); });
    box.querySelectorAll('.gcc-tip-go').forEach(b=>b.onclick=()=>tipAct(st,+b.dataset.tip,+(b.dataset.c||0),!!b.dataset.caret));
    box.querySelectorAll('[data-tipok]').forEach(b=>b.onclick=()=>{ const t=(st.tips||[])[+b.dataset.tipok]; if(t) st.tipSeen.add(t.key); render(st); });
  }

  /* ---------- 改字 ---------- */
  function setText(st,ta,value){
    st.internal=true; ta.value=value;
    try{ ta.dispatchEvent(new Event('input',{bubbles:true})); }finally{ st.internal=false; }
  }
  function act(st,what){
    const ta=document.getElementById(st.taId), box=document.getElementById(st.boxId); if(!ta||!box) return;
    if(what==='close'){ box.innerHTML=''; delete states[st.taId]; return; }
    if(what==='tipsmore'){ st.tipsAll=true; render(st); return; }
    if(what==='again'){ st.skipped.clear(); st.skipCount=0; render(st); return; }
    const it=st.cur; if(!it){ render(st); return; }
    if(what==='skip'){ st.skipped.add(it._key); st.skipCount++; st.gloss=null; render(st); return; }
    const text=ta.value, f=focusOf(it,text);
    if(it.blocked){ st.skipped.add(it._key); st.fixedLog.push({cat:CAT_ZH[catOf(it)]||catOf(it),from:f.from,to:'（自己改）'}); st.gloss=null; render(st); return; }
    let next=null, at=it.i, len=0;
    if(it.cat==='句尾標點'){ const end=text.replace(/\s+$/,'').length; next=text.slice(0,end)+'.'+text.slice(end); at=end; len=1; }
    else if(it.cat==='重複字'){ let s=it.i; while(s>0&&/[ \t]/.test(text[s-1])) s--; next=text.slice(0,s)+text.slice(it.j); at=s; len=0; }
    else { next=gc().apply?gc().apply(it,text,{},true):null; if(next===null&&it.source===undefined) next=text.slice(0,it.i)+it.fix+text.slice(it.j); len=String(it.fix).length; }
    if(next===null){ st.skipped.add(it._key); st.skipCount++; render(st); return; }
    const delta=next.length-text.length, end0=it.cat==='句尾標點'?at:it.j;
    st.fixed=st.fixed.map(r=>r[0]>=end0?[r[0]+delta,r[1]+delta]:r);
    if(len) st.fixed.push([at+(f.i-it.i>0&&it.cat!=='句尾標點'?f.i-it.i:0),at+len]);
    st.fixedLog.push({cat:CAT_ZH[catOf(it)]||catOf(it),from:f.from,to:f.to});
    st.gloss=null; st.focusNext=true;
    setText(st,ta,next);
    render(st);
  }

  function start(taId,boxId){
    const ta=document.getElementById(taId), box=document.getElementById(boxId); if(!ta||!box) return;
    if(!ta.value.trim()){ try{ toast('先在框框裡輸入英文句子，再按「一步一步改」'); }catch(e){} ta.focus(); return; }
    injectCSS();
    const st=states[taId]={taId,boxId,skipped:new Set(),skipCount:0,fixed:[],fixedLog:[],cur:null,gloss:null,internal:false,timer:null,tipSeen:new Set(),tipLog:[],tips:[],tipsAll:false};
    if(!ta.dataset.gccWired){ ta.dataset.gccWired='1'; ta.addEventListener('input',()=>{ const s=states[taId]; if(!s||s.internal) return; clearTimeout(s.timer); s.timer=setTimeout(()=>{ s.fixed=[]; render(s); },500); }); }
    render(st);
    box.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  /* 給其他頁用的按鈕 */
  const button=(taId,boxId,label)=>`<button type="button" class="btn btn-ghost gcc-open" onclick="GCCoach.start('${taId}','${boxId}')">${label||'🐾 一步一步改（教我每個字）'}</button>`;

  let cssDone=false;
  function injectCSS(){
    if(cssDone) return; cssDone=true;
    const css=`
.gcc{border:1.5px solid var(--teal-line);border-radius:16px;background:var(--paper);padding:16px 16px 18px;margin:14px 0;color:var(--ink);font-size:15.5px;line-height:1.7}
.gcc-top{display:flex;align-items:center;gap:10px}.gcc-top b{font-size:16px;color:var(--navy)}
.gcc-step{margin-left:auto;font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.gcc-x{border:0;background:none;font-size:18px;color:var(--muted);cursor:pointer;min-width:36px;min-height:36px;border-radius:8px}.gcc-x:hover{background:var(--bg)}
.gcc-bar{height:6px;border-radius:9px;background:var(--line);margin:8px 0 14px;overflow:hidden}.gcc-bar i{display:block;height:100%;background:var(--teal);border-radius:9px;transition:width .3s}
.gcc-sent{font-size:19px;line-height:2.15;padding:10px 12px;background:var(--bg);border-radius:12px;overflow-wrap:anywhere}
.gcc-w{font:inherit;color:inherit;background:none;border:0;padding:1px 3px;margin:0 -1px;border-radius:7px;cursor:pointer;border-bottom:2px solid transparent}
.gcc-w:hover{background:var(--teal-bg)}
.gcc-w.bad,.gcc-p.bad{border-bottom:2px dashed var(--bad)}
.gcc-w.cur,.gcc-p.cur,.gcc-ws.cur{background:#FFE58A;color:#3d2c14;border-bottom:2px solid #E0A400;font-weight:600}
.gcc-w.ok,.gcc-p.ok{background:var(--good-bg);color:#3f6a33;border-bottom:2px solid var(--good)}
.gcc-ws.cur{border-radius:5px;padding:0 2px;color:#a07400}
.gcc-slot{padding:0 4px;border-radius:5px}
.gcc-hint{font-size:12.5px;color:var(--muted);margin:6px 2px 0}
.gcc-gloss:empty{display:none}.gcc-gloss{margin-top:8px}
.gcc-gl{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:7px 10px;border-radius:10px;background:var(--teal-bg);margin:6px 0;font-size:15px}
.gcc-gl.x{background:var(--bad-bg)}.gcc-gl.y{background:var(--good-bg)}
.gcc-gl-zh{color:var(--body)}.gcc-gl-zh i{font-style:normal;font-size:12px;color:var(--muted);border:1px solid var(--line);border-radius:6px;padding:0 5px;margin-right:6px;background:var(--paper)}
.gcc-say{border:0;background:none;cursor:pointer;font-size:15px;min-width:32px;min-height:32px;border-radius:8px}.gcc-say:hover{background:var(--paper)}
.gcc-card{margin-top:14px;border-top:1px dashed var(--line);padding-top:12px}
.gcc-cat{display:inline-block;font-size:12.5px;font-weight:700;color:var(--teal);background:var(--teal-bg);border-radius:999px;padding:2px 10px;letter-spacing:.02em}
.gcc-change{font-size:22px;margin:8px 0 4px;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 10px;overflow-wrap:anywhere}
.gcc-change .gcc-arrow{color:var(--muted);font-size:18px}
.gcc s.x,.gcc .x{color:#b5523a}.gcc s.x{text-decoration-thickness:2px}.gcc .y{color:#4d7f40}
.gcc-sp{opacity:.6}
.gcc-sec{margin-top:12px}.gcc-sec h4{font-size:14px;color:var(--navy);margin:0 0 4px}
.gcc-why{margin:0;color:var(--ink)}
.gcc-forms{display:inline-block;font-family:var(--mono);font-size:14px;background:var(--bg);border-radius:6px;padding:0 6px}.gcc-forms b{color:#4d7f40}
.gcc-spell{display:inline-grid;gap:2px;margin-top:6px;font-family:var(--mono);font-size:20px;letter-spacing:.12em;background:var(--bg);border-radius:8px;padding:6px 12px}
.gcc-spell em{font-style:normal;font-size:13px;color:var(--muted);margin-right:8px;letter-spacing:0}
.gcc-spell .x{background:var(--bad-bg);color:#b5523a;font-weight:700;border-radius:3px}.gcc-spell .y{background:var(--good-bg);color:#4d7f40;font-weight:700;border-radius:3px}
.gcc-ex{margin-top:12px;display:grid;gap:4px;font-size:14.5px;background:var(--bg);border-radius:10px;padding:8px 12px}
.gcc-ex em{font-style:normal;font-weight:700;font-size:12.5px;margin-right:8px}
.gcc-warn{margin-top:10px;background:var(--amber-bg);color:var(--amber);border-radius:8px;padding:7px 10px;font-size:14px}
.gcc-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.gcc-acts .btn{min-height:46px}
.gcc-ok{font-size:16px}
.gcc-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.gcc-chip{background:var(--good-bg);color:#3f6a33;border:1px solid var(--good-line);border-radius:999px;padding:2px 10px;font-size:13.5px}
.gcc-log{margin:6px 0 0;padding-left:20px;font-size:14.5px;columns:2;column-gap:24px}
.gcc-done p{margin:8px 0 0}
.gcc-open{margin-top:8px}
.gcc-tips{margin-top:18px;border-top:1.5px solid var(--teal-line);padding-top:14px;display:grid;gap:12px}
.gcc-tips-h{margin:0;font-size:16px;color:var(--navy)}
.gcc-tips-sub{margin:0!important;font-size:14px;color:var(--body)}
.gcc-tip{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--paper)}
.gcc-tip-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}.gcc-tip-head b{font-size:15.5px;color:var(--ink)}
.gcc-tip-q{margin-top:8px;font-size:16.5px;line-height:1.9;background:var(--bg);border-radius:10px;padding:6px 10px;overflow-wrap:anywhere}
.gcc-tip-q mark{background:#FFE58A;color:#3d2c14;border-radius:4px;padding:0 2px}
.gcc-tip-q mark.del{background:var(--bad-bg);color:#b5523a;text-decoration:line-through}
.gcc-tip .gcc-why{margin-top:8px;font-size:14.5px}
.gcc-tip-ex>div{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:baseline}
.gcc-tip-gl .gcc-gl{font-size:14px;margin:4px 0}
.gcc-tip .gcc-acts{margin-top:10px}.gcc-tip .gcc-acts .btn{min-height:42px}
.gcc-tip-used{margin:0!important;color:#3f6a33;font-weight:600;font-size:14px}
.gcc-tip-none{margin:0!important;color:var(--body)}
.gcc-note{color:var(--muted);font-size:13px}
.gcc-tip-more{justify-self:start}
:root[data-theme="dark"] .gcc-tip-q mark{background:#6b5714;color:#fff3c4}
:root[data-theme="dark"] .gcc-w.cur,:root[data-theme="dark"] .gcc-p.cur{background:#6b5714;color:#fff3c4}
@media(max-width:560px){.gcc{padding:12px}.gcc-sent{font-size:17.5px}.gcc-change{font-size:19px}.gcc-acts .btn{flex:1 1 100%}.gcc-log{columns:1}}
@media(prefers-reduced-motion:reduce){.gcc-bar i{transition:none}}`;
    const el=document.createElement('style'); el.id='gcc-css'; el.textContent=css; document.head.appendChild(el);
  }

  const api={start,button,lemma,gloss,focusOf,issuesOf,why:(it,text)=>why(it,Object.assign(focusOf(it,text),{src:text}),text)};
  if(typeof module==='object'&&module.exports) module.exports=api; else root.GCCoach=api;
})(typeof globalThis!=='undefined'?globalThis:this);
