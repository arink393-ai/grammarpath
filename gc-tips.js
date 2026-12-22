/* 寫作建議 GCTips：文法改完之後，告訴學生「怎麼寫會更好」
   不是錯誤，是讓句子更通順、更生動的建議：換更精準的字、把短句連起來、換個開頭、補上原因……
   每一則都引用學生自己的句子，能安全改寫的就附「套用」按鈕（學生自己決定要不要用）。
   純文字運算、不碰 DOM；畫面由 gc-coach.js 的完成畫面負責。
   依賴（可無）：VF_SHEET（判斷過去式）、GC（共用的語氣／慣用語建議）。 */
(function(root){
  'use strict';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const gc=()=>typeof GC!=='undefined'?GC:root.GC;
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const art=w=>/^[aeiou]/i.test(w)&&!/^(u[bcfhjkqrst][aeiou]|one|eu)/i.test(w)||/^(hour|honest)/i.test(w)?'an':'a';

  /* ---------- 過去式判斷（讓「把兩句連起來」不會把現在式和過去式接在一起） ---------- */
  let V2=null;
  function isPast(w){
    w=String(w).toLowerCase();
    if(!V2){ V2=new Set(['was','were','had','did']); const rows=typeof VF_SHEET!=='undefined'?VF_SHEET:(root.VF_SHEET||[]); rows.forEach(r=>{ if(r[2]!==r[0]) V2.add(r[2]); }); }
    return V2.has(w)||/[^e]ed$|[^aeiou]ied$/.test(w);
  }

  /* ---------- 句子切分 ---------- */
  function sentences(text){
    const out=[], re=/[^.!?\n]+[.!?]*/g; let m;
    while((m=re.exec(text))){
      const lead=m[0].match(/^\s*/)[0].length, raw=m[0].slice(lead).replace(/\s+$/,'');
      if(!raw) continue;
      const i=m.index+lead, j=i+raw.length, endP=(raw.match(/[.!?]+$/)||[''])[0];
      const body=raw.slice(0,raw.length-endP.length);
      out.push({i,j,s:raw,body,end:endP,words:body.match(/[A-Za-z']+/g)||[]});
    }
    return out;
  }
  const mark=(s,a,b)=>esc(s.slice(0,a))+'<mark>'+esc(s.slice(a,b))+'</mark>'+esc(s.slice(b));
  const SUBJ=/^(I|We|You|They|He|She)$/;
  const CONJ=/\b(and|but|because|so|or|when|if|while|after|before|then)\b/i;

  /* ---------- 字表 ---------- */
  /* very + 形容詞 → 一個本身就很強的字 */
  const VERY={
    good:['great','excellent','wonderful'], bad:['terrible','awful'], happy:['delighted','thrilled'], sad:['upset','miserable'],
    tired:['exhausted'], hungry:['starving'], big:['huge','enormous'], large:['huge','enormous'], small:['tiny'], cold:['freezing'],
    hot:['boiling'], beautiful:['gorgeous','stunning'], pretty:['lovely','gorgeous'], interesting:['fascinating'], funny:['hilarious'],
    scared:['terrified'], afraid:['terrified'], angry:['furious'], important:['essential','crucial'], difficult:['challenging','tough'],
    hard:['challenging','tough'], smart:['brilliant'], clever:['brilliant'], clean:['spotless'], dirty:['filthy'], crowded:['packed'],
    quiet:['silent'], surprised:['amazed'], excited:['thrilled'], cute:['adorable'], ugly:['hideous'], rich:['wealthy'],
    strong:['powerful'], sure:['certain'], wet:['soaked'], full:['stuffed'], boring:['dull'], nice:['lovely','wonderful']
  };
  /* 同一篇用了好幾次的字 → 換一個說法 */
  const REPEAT={ good:['great','wonderful','fantastic'], nice:['lovely','pleasant'], fun:['enjoyable','exciting'], happy:['glad','cheerful'] };
  const TIME_END=/\s+(yesterday|today|tomorrow|last (?:night|week|weekend|month|year|summer|winter|spring|fall|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)|every (?:day|morning|night|week|weekend|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)|after school|on weekends|on the weekend|in the (?:morning|afternoon|evening)|at night|this (?:morning|afternoon|evening|week|weekend)|\d+ (?:days|weeks|years) ago)$/i;
  const LOWER_OK=/^(the|my|we|he|she|it|they|there|our|your|his|her|their|a|an|this|that|these|those|you)$/i;
  const TRANS=/\b(first|firstly|second|secondly|then|next|after that|later|finally|at last|in the end|however|also|besides|in addition|moreover|because|so|but|when|after|before|for example)\b/i;

  /* ---------- 主函式 ---------- */
  function suggest(text){
    text=String(text||'');
    const S=sentences(text), out=[], used=[];
    const overlaps=(i,j)=>used.some(r=>r[0]<j&&i<r[1]);
    const push=(o,i,j)=>{ out.push(o); if(i!==undefined) used.push([i,j]); };

    /* 1. Because… 自己一句（片段句）→ 接回前一句 */
    S.forEach((c,k)=>{
      const p=S[k-1]; if(!p||p.end!=='.'||!/^Because\s/.test(c.s)) return;
      const dot=p.j-1, before=p.s+' '+c.s, after=p.body+' because'+c.s.slice(7);
      push({key:'because-frag:'+c.body, pri:1, tag:'句子連起來', title:'Because 不要自己一句',
        quote:esc(p.s)+' '+mark(c.s,0,7),
        tip:'<b>because</b> 後面講的是「原因」，原因要掛在主要的句子後面：<b>主要的事 ＋ because ＋ 原因</b>。單獨一句 <i>Because…</i> 在寫作裡是不完整的句子。把句點拿掉，兩句接成一句就好。',
        before, after, edits:[[{i:dot,j:c.i+7,r:' because'}]], labels:['套用這句']}, dot, c.j);
    });

    /* 2. And / But / So 開頭 → 和前一句用逗號接起來 */
    S.forEach((c,k)=>{
      const p=S[k-1], m=c.s.match(/^(And|But|So)\s+(?!far\b|many\b|much\b)/); if(!m||!p||p.end!=='.'||p.words.length>12||overlaps(p.i,c.j)) return;
      const w=m[1].toLowerCase(), dot=p.j-1, after=p.body+', '+w+c.s.slice(m[1].length);
      const zh={and:'而且',but:'但是',so:'所以'}[w];
      push({key:'conj-start:'+c.body, pri:2, tag:'句子連起來', title:`${m[1]} 放到句子中間`,
        quote:esc(p.s)+' '+mark(c.s,0,m[1].length),
        tip:`<b>${w}</b>（${zh}）是用來「連接兩件事」的字。寫作時把它放在兩句中間、前面加逗號，比放在句首更通順：<b>前一句, ${w} 後一句</b>。`,
        before:p.s+' '+c.s, after, edits:[[{i:dot,j:c.i+m[1].length,r:', '+w}]], labels:['套用這句']}, dot, c.j);
    });

    /* 3. I like X. They/It are… → I like X because they are… */
    S.forEach((c,k)=>{
      const p=S[k-1]; if(!p||p.end!=='.'||overlaps(p.i,c.j)) return;
      const a=p.body.match(/^(I|We|They|You|He|She)\s+(?:really\s+)?(like|likes|love|loves|liked|loved|enjoy|enjoys|enjoyed)\s+([A-Za-z]+(?:\s[A-Za-z]+)?)$/);
      if(!a) return;
      const last=a[3].split(' ').pop().toLowerCase();
      const b=c.body.match(/^([A-Za-z]+)\s+(is|are|was|were)\s+(.+)$/); if(!b) return;
      const subj=b[1].toLowerCase(); let pron;
      if(/^(it|they|he|she)$/.test(subj)) pron=subj; else if(subj===last) pron=/s$/.test(last)&&!/ss$/.test(last)?'they':'it'; else return;
      if(pron==='it'&&/^(are|were)$/.test(b[2])||pron==='they'&&/^(is|was)$/.test(b[2])) return;
      const after=p.body+' because '+pron+' '+b[2]+' '+b[3]+(c.end||'.');
      push({key:'because-join:'+p.body, pri:3, tag:'句子連起來', title:'用 because 說出原因',
        quote:mark(p.s,0,p.s.length)+' '+mark(c.s,0,c.s.length),
        tip:'第二句其實就是第一句的「原因」。用 <b>because</b>（因為）把兩句接起來，讀者馬上看懂兩件事的關係，句子也不會一直很短。',
        before:p.s+' '+c.s, after, edits:[[{i:p.j-1,j:c.i+b[1].length,r:' because '+pron}]], labels:['套用這句']}, p.i, c.j);
    });

    /* 4. 主詞一樣的兩個短句 → 用 and 接起來 */
    let combos=0;
    S.forEach((c,k)=>{
      const p=S[k-1]; if(combos>=2||!p||p.end!=='.'||overlaps(p.i,c.j)) return;
      if(p.words.length<3||c.words.length<3||p.words.length>8||c.words.length>8) return;
      if(!SUBJ.test(p.words[0])||p.words[0].toLowerCase()!==c.words[0].toLowerCase()) return;
      if(!new RegExp('^'+p.words[0]+'\\s').test(c.s)||CONJ.test(p.body)||CONJ.test(c.body)) return;
      if(isPast(p.words[1])!==isPast(c.words[1])) return;
      const sameV=p.words[1].toLowerCase()===c.words[1].toLowerCase();
      if(sameV&&/^(am|is|are|was|were)$/i.test(p.words[1])&&[p,c].some(x=>/^\S+\s+\S+\s+([0-9]|[A-Z])/.test(x.body))) return;
      const cut=c.s.match(sameV?/^\S+\s+\S+\s+/:/^\S+\s+/)[0].length;
      const after=p.body+' and '+c.s.slice(cut);
      combos++;
      push({key:'combine:'+p.body, pri:4, tag:'句子連起來', title:'兩個短句接成一句',
        quote:mark(p.s,0,p.s.length)+' '+mark(c.s,0,cut).replace('<mark>','<mark class="del">'),
        tip:`兩句的主詞都是 <b>${esc(p.words[0])}</b>${sameV?`，動詞也都是 <b>${esc(p.words[1])}</b>`:''}。用 <b>and</b> 接起來，${sameV?'主詞和動詞':'第二個主詞'}就不用再寫一次，讀起來更順、更像一個完整的想法。`,
        before:p.s+' '+c.s, after, edits:[[{i:p.j-1,j:c.i+cut,r:' and '}]], labels:['套用這句']}, p.i, c.j);
    });

    /* 5. very + 形容詞 → 一個更精準的字 */
    const vre=/\b(?:([Aa]n?)\s+)?((?:[Vv]ery\s+)+)([a-z]+)\b/g; let vm;
    while((vm=vre.exec(text))){
      const adj=vm[3].toLowerCase(), ch=VERY[adj]; if(!ch) continue;
      const vi=vm.index+(vm[1]?vm[0].indexOf(vm[2]):0);
      if(/\b(not|never)\s+$|n't\s+$/i.test(text.slice(Math.max(0,vi-12),vi))) continue;
      if(/^\s+(at|for|to|with|of)\b/i.test(text.slice(vm.index+vm[0].length))&&/^(good|bad|happy|sure|afraid|full)$/.test(adj)) continue;
      const i=vm.index, j=vm.index+vm[0].length; if(overlaps(i,j)) continue;
      const startOfSent=/(^|[.!?]\s+)$/.test(text.slice(0,i));
      const fix=w=>{ let r=vm[1]?art(w)+' '+w:w; return startOfSent?cap(r):r; };
      const [a,b]=sentOf(S,i);
      push({key:'very:'+text.slice(i,j).toLowerCase(), pri:5, tag:'換更精準的字', title:`very ${adj} → ${ch.join(' / ')}`,
        quote:mark(text.slice(a,b),vi-a,j-a),
        tip:`<b>very ${esc(adj)}</b> 沒有錯，但寫作時換成一個「本身就很強」的字，句子會更精準、更生動。這些字已經有「非常」的意思，前面<b>不要再加 very</b>（✗ very ${esc(ch[0])}）。`+(vm[1]?` 冠詞也要跟著換：母音開頭用 <b>an</b>。`:''),
        before:text.slice(a,b), after:text.slice(a,i)+fix(ch[0])+text.slice(j,b), words:ch,
        edits:ch.map(w=>[{i,j,r:fix(w)}]), labels:ch.map(w=>`換成 ${fix(w).replace(/^(an?|An?) /,'$1 ')}`)}, i, j);
    }

    /* 5b. very fun → so much fun；very ＋本身就很強的字（very excellent／very delicious）→ 拿掉 very */
    const STRONG=/^(excellent|perfect|amazing|wonderful|fantastic|delicious|terrible|awful|huge|enormous|tiny|freezing|boiling|starving|exhausted|furious|terrified|unique|favorite|favourite|brilliant|gorgeous|hilarious|essential)$/;
    const vre2=/\b([Vv]ery|[Ss]o\s+very)\s+([a-z]+)\b/g; let v2;
    while((v2=vre2.exec(text))){
      const w=v2[2].toLowerCase(), i=v2.index, j=i+v2[0].length; if(overlaps(i,j)) continue;
      const [a,b]=sentOf(S,i), startOfSent=/(^|[.!?]\s+)$/.test(text.slice(0,i));
      if(w==='fun'){
        const opts=['so much fun','really fun','a lot of fun'], fx=x=>startOfSent?cap(x):x;
        push({key:'very-fun:'+i, pri:5, tag:'換更自然的說法', title:'very fun → so much fun',
          quote:mark(text.slice(a,b),i-a,j-a),
          tip:'<b>fun</b> 原本是名詞（樂趣），母語人士很少說 <i>very fun</i>。想說「很好玩」，更自然的說法是 <b>so much fun</b>、<b>really fun</b> 或 <b>a lot of fun</b>。',
          before:text.slice(a,b), after:text.slice(a,i)+fx(opts[0])+text.slice(j,b), words:opts,
          edits:opts.map(x=>[{i,j,r:fx(x)}]), labels:opts.map(x=>'換成 '+x)}, i, j);
      } else if(STRONG.test(w)){
        const fx=startOfSent?cap(v2[2]):v2[2];
        push({key:'very-strong:'+i, pri:5, tag:'換更精準的字', title:`very ${w} → ${w}`,
          quote:mark(text.slice(a,b),i-a,j-a),
          tip:`<b>${esc(w)}</b> 本身就已經是「非常…」的意思了（例如 delicious＝非常好吃、excellent＝非常好），前面不用再加 very。想再加強可以用 <b>really</b> 或 <b>absolutely</b>：<i>absolutely ${esc(w)}</i>。`,
          before:text.slice(a,b), after:text.slice(a,i)+fx+text.slice(j,b), words:[w],
          edits:[[{i,j,r:fx}]], labels:['拿掉 very']}, i, j);
      }
    }

    /* 6. 一句話太長、and 太多 → 拆成兩句 */
    S.forEach(c=>{
      const ands=(c.body.match(/\band\b/gi)||[]).length;
      if(!(c.words.length>=16&&ands>=3||c.words.length>=28&&!/,/.test(c.body))||overlaps(c.i,c.j)) return;
      /* 優先在 and then 拆；否則選最靠近中間的 and ＋主詞 */
      const re=/\s+and\s+(then\s+)?(I|we|he|she|they)\b/gi, cands=[]; let m, pick=null;
      while((m=re.exec(c.body))) if(m.index>c.body.length*0.25) cands.push(m);
      pick=cands.find(x=>x[1])||cands.sort((x,y)=>Math.abs(x.index-c.body.length/2)-Math.abs(y.index-c.body.length/2))[0]||null;
      const base={key:'long:'+c.body, pri:6, tag:'拆開長句', title:'一句話太長了', quote:esc(c.s),
        tip:`這一句有 <b>${c.words.length}</b> 個字${ands>=3?`、用了 <b>${ands}</b> 次 and`:''}，讀者一口氣讀不完。在中間拆成兩句，第二句用 <b>Then</b>（然後）／<b>After that</b>（在那之後）開頭，順序一樣清楚。`};
      if(pick){
        const subj=pick[2]==='I'?'I':pick[2].toLowerCase(), at=c.i+pick.index, end=at+pick[0].length;
        base.before=c.s; base.after=c.body.slice(0,pick.index)+'. Then '+subj+c.body.slice(pick.index+pick[0].length)+(c.end||'.');
        base.edits=[[{i:at,j:end,r:'. Then '+subj}]]; base.labels=['套用：在這裡拆開'];
      }
      push(base, c.i, c.j);
    });

    /* 7. 好幾句都用同一個字開頭 → 換個開頭 */
    if(S.length>=3){
      const cnt={}; S.forEach(c=>{ const w=(c.words[0]||'').toLowerCase(); if(w) cnt[w]=(cnt[w]||0)+1; });
      const [w,n]=Object.entries(cnt).sort((x,y)=>y[1]-x[1])[0]||[];
      const firsts=S.map(c=>(c.words[0]||'').toLowerCase()), run3=firsts.some((x,k)=>x===w&&firsts[k+1]===w&&firsts[k+2]===w);
      if(n>=3&&(n/S.length>=0.6||run3)){
        const same=S.filter(c=>(c.words[0]||'').toLowerCase()===w);
        const mv=same.find(c=>TIME_END.test(c.body)&&!overlaps(c.i,c.j));
        const first=same[0].words[0];
        const o={key:'start:'+w, pri:7, tag:'換個開頭', title:`${n} 句都用「${first}」開頭`,
          quote:same.slice(0,3).map(c=>mark(c.s,0,c.words[0].length)).join(' ')+(same.length>3?' …':''),
          tip:`連續好幾句都是「${esc(first)} …」，讀起來會像在條列。把<b>時間</b>或<b>地點</b>放到句子最前面（後面加逗號），例如 <i>Yesterday, … ／ After school, … ／ On weekends, …</i>，或用 <b>When…, </b>、<b>Because…, </b> 開頭，句子就有變化了。`};
        if(mv){
          const tm=mv.body.match(TIME_END), phrase=tm[1], restBody=mv.body.slice(0,tm.index);
          const fw=restBody.match(/^\S+/)[0], rest=(fw!=='I'&&LOWER_OK.test(fw)?fw.toLowerCase():fw)+restBody.slice(fw.length);
          o.before=mv.s; o.after=cap(phrase)+', '+rest+(mv.end||'.');
          o.edits=[[{i:mv.i,j:mv.i+mv.body.length,r:cap(phrase)+', '+rest}]]; o.labels=['套用：把時間放前面'];
          used.push([mv.i,mv.j]);
        } else { o.before='I went to the park. I played basketball. I was happy.'; o.after='After school, I went to the park. We played basketball there, and it made me happy.'; o.example=true; }
        out.push(o);
      }
    }

    /* 8. 同一個字用太多次 → 換個說法 */
    for(const [w,ch] of Object.entries(REPEAT)){
      const re=new RegExp('\\b'+w+'\\b','gi'), hits=[]; let m;
      while((m=re.exec(text))) if(!overlaps(m.index,m.index+w.length)) hits.push(m.index);
      if(hits.length<2) continue;
      const pick=hits.slice(1).find(i=>{
        const pre=text.slice(Math.max(0,i-14),i), post=text.slice(i+w.length,i+w.length+10);
        if(w==='good'&&/^\s+(morning|night|luck|job|afternoon|evening|bye)\b/i.test(post)) return false;
        if(w==='good'&&/^\s+(at|for)\b/i.test(post)) return false;
        if(w==='fun'||w==='happy') return /\b(is|was|are|were|be|been|am|'s|an?|so|really|very)\s+$/i.test(pre)&&!/\b(have|has|had|having)\s+$/i.test(pre);
        return true;
      });
      if(pick===undefined) continue;
      const preArt=text.slice(0,pick).match(/\b([Aa]n?)\s+$/), i=preArt?pick-preArt[0].length:pick, j=pick+w.length;
      const chs=ch.filter(x=>!(x==='glad'&&!/\b(is|was|are|were|be|am|'m|'s|'re)\s+$/i.test(text.slice(0,pick))));
      const fix=x=>{ const r=preArt?(preArt[1][0]==='A'?cap(art(x)):art(x))+' '+x:x; return r; };
      const [a,b]=sentOf(S,pick);
      push({key:'repeat:'+w, pri:8, tag:'換更精準的字', title:`「${w}」用了 ${hits.length} 次`,
        quote:mark(text.slice(a,b),pick-a,j-a),
        tip:`同一篇裡 <b>${w}</b> 出現了 ${hits.length} 次。好文章會換不同的字來說，讓讀者不覺得重複。可以換成：${chs.map(x=>'<b>'+x+'</b>').join('、')}。`,
        before:text.slice(a,b), after:text.slice(a,i)+fix(chs[0])+text.slice(j,b), words:chs,
        edits:chs.map(x=>[{i,j,r:fix(x)}]), labels:chs.map(x=>'換成 '+fix(x))}, i, j);
    }
    /* like 用了三次以上 */
    {
      const re=/\b(?:(?:I|we|you|they|he|she|also|really|still)\s+)(like|likes|liked)\b/gi, hits=[]; let m;
      while((m=re.exec(text))){ const k=m.index+m[0].length-m[1].length; if(!overlaps(k,k+m[1].length)) hits.push([k,m[1]]); }
      if((text.match(/\blik(e|es|ed)\b/gi)||[]).length>=3&&hits.length>=2){
        const [k,form]=hits[hits.length-1], to=form.replace(/lik/i,'lov'), [a,b]=sentOf(S,k);
        push({key:'repeat:like', pri:8, tag:'換更精準的字', title:'「like」用了好幾次',
          quote:mark(text.slice(a,b),k-a,k-a+form.length),
          tip:'一直寫 like 會有點單調。可以換成 <b>love</b>（很愛）、<b>enjoy ＋ V-ing</b>（喜歡做…，例如 enjoy swimming）、<b>be into</b>（很迷…，例如 I\'m into music）。',
          before:text.slice(a,b), after:text.slice(a,k)+to+text.slice(k+form.length,b), words:['love','enjoy'],
          edits:[[{i:k,j:k+form.length,r:to}]], labels:['換成 '+to]}, k, k+form.length);
      }
    }

    /* 9. 只說「喜歡」「很好玩」，沒說為什麼 → 補上原因或細節 */
    let reasons=0;
    S.forEach((c,k)=>{
      if(reasons>=1||overlaps(c.i,c.j)||c.end!=='.'||CONJ.test(c.body)) return;
      const nx=S[k+1]; if(nx&&/^(Because|It|They|This|That|He|She)\b/.test(nx.s)) return;
      const like=/^(I|We)\s+(?:really\s+)?(like|love|enjoy)\s+\S/.test(c.body)&&c.words.length<=7;
      const vague=/^(It|That|This|The [a-z]+)\s+(was|is)\s+(?:very |so |really )?(fun|good|nice|great|interesting|boring|bad|exciting|amazing)$/i.test(c.body);
      if(!like&&!vague) return;
      reasons++;
      push({key:'reason:'+c.body, pri:9, tag:'加上原因', title:like?'說說為什麼喜歡':'說說哪裡'+(/boring|bad/i.test(c.body)?'不好':'好玩、好在哪'),
        quote:mark(c.s,0,c.body.length),
        tip:like?'只寫「我喜歡」，讀者不知道你為什麼喜歡。在句尾加上 <b>because ＋ 原因</b>，或下一句舉一個例子，內容就豐富了。':'「很好玩／很好」是感覺，讀者看不到畫面。加上 <b>because ＋ 發生了什麼</b>，或補一句具體的事（做了什麼、看到什麼），文章就生動了。',
        before:c.s, after:c.body+' because ______'+'.', caret:c.i+c.body.length, labels:['✍️ 我去補原因（游標停在句尾）']}, c.i, c.j);
    });

    /* 10. things → 說具體一點 */
    {
      const m=text.match(/\b(many|some|a lot of|lots of|the|these|those|other|good|bad|fun|interesting)?\s*things\b/i);
      if(m&&!overlaps(m.index,m.index+m[0].length)){
        const k=text.search(/\bthings\b/i), [a,b]=sentOf(S,k);
        push({key:'things', pri:10, tag:'說具體一點', title:'「things」是什麼？',
          quote:mark(text.slice(a,b),k-a,k-a+6),
          tip:'<b>things</b>（東西／事情）太籠統了，讀者猜不到是什麼。直接說出來，例如 <i>I bought many things.</i> → <i>I bought snacks, a comic book, and a hat.</i>',
          caret:k+6, labels:['✍️ 我去改得具體一點']}, k, k+6);
      }
    }

    /* 11. 四句以上卻沒有任何連接詞 → 加轉折詞 */
    {
      const nar=S.filter(c=>SUBJ.test(c.words[0]||'')&&c.words.slice(1,3).some(isPast)&&!TRANS.test(c.body));
      if(S.length>=4&&nar.length>=3&&!TRANS.test(text.replace(/\band\b/gi,''))){
        const ex=nar.slice(0,3).map(c=>c.s), lc=s=>/^I\b/.test(s)?s:s.replace(/^\S+/,w=>w.toLowerCase());
        out.push({key:'transition', pri:11, tag:'加連接詞', title:'用 First / Then / Finally 串起來',
          quote:esc(ex.join(' ')),
          tip:'你寫了好幾件發生過的事，但句子之間沒有「接著」的字，讀起來像一張清單。加上 <b>First,</b>（首先）<b>Then,</b>（然後）<b>After that,</b>（之後）<b>Finally,</b>（最後），讀者就能跟著時間順序走。',
          before:ex.join(' '), after:`First, ${lc(ex[0])} Then, ${lc(ex[1])} Finally, ${lc(ex[2])}`, example:true});
      }
    }

    /* 12. 共用規則裡的語氣／慣用語建議（I think → In my view 等） */
    const G=gc();
    if(G&&G.check){
      let items=[]; try{ items=G.check(text,{}).filter(x=>x.shared&&(x.kind==='tone'||x.kind==='idiom'||x.ruleID==='let-me-know')&&x.fix!==undefined); }catch(e){}
      items.forEach(x=>{
        if(overlaps(x.i,x.j)) return;
        const [a,b]=sentOf(S,x.i);
        push({key:'tone:'+x.ruleID+':'+x.i, pri:12, tag:x.kind==='idiom'?'口語慣用語':'語氣',
          title:`${x.snip} → ${x.fix}`, quote:mark(text.slice(a,b),x.i-a,x.j-a),
          tip:esc(x.msg||x.explanation||'')+(x.usage?` <span class="gcc-note">（${esc(x.usage)}）</span>`:'')+(x.meaningWarning?` ⚠️ ${esc(x.meaningWarning)}`:''),
          before:text.slice(a,b), after:text.slice(a,x.i)+x.fix+text.slice(x.j,b), words:String(x.fix).match(/[A-Za-z']+/g),
          edits:[[{i:x.i,j:x.j,r:x.fix}]], labels:['換成 '+x.fix]}, x.i, x.j);
      });
    }

    return out.sort((x,y)=>x.pri-y.pri);
  }
  function sentOf(S,pos){ const c=S.find(c=>c.i<=pos&&pos<c.j+1)||{i:0,j:0}; return [c.i,c.j]; }

  /* 套用一則建議的第 n 個選項：edits 由後往前改，位置不會跑掉 */
  function apply(text,sg,n){
    const ed=(sg.edits||[])[n||0]; if(!ed) return null;
    let t=String(text); [...ed].sort((a,b)=>b.i-a.i).forEach(e=>{ t=t.slice(0,e.i)+e.r+t.slice(e.j); });
    return t;
  }

  const api={suggest,apply,sentences};
  if(typeof module==='object'&&module.exports) module.exports=api; else root.GCTips=api;
})(typeof globalThis!=='undefined'?globalThis:this);
