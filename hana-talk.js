(() => {
const scenes = `早餐店點餐|What would you like?|I'd like an egg sandwich.|Anything to drink?|A small iced tea, please.|For here or to go?|To go, thanks.
認識新同學|Hi, I'm Hana. What's your name?|I'm Mia. Nice to meet you!|Are you new here?|Yes, it's my first day.|Want to sit with me?|Sure! Thanks.
搭公車|Where are you headed?|I'm going to the station.|Take the number five bus.|Where's the stop?|Right across the street.|Great, thank you!
超市結帳|Did you find everything?|Yes, thanks.|Do you need a bag?|No, I brought my own.|Cash or card?|By card, please.
下雨改約|It's pouring outside!|Should we cancel our picnic?|How about a movie instead?|Sounds good. What time?|Let's meet at two.|See you then!
診所掛號|How can I help you?|I'd like to see a doctor.|Do you have an appointment?|No. Is there an opening today?|We have one at three.|That works for me.
圖書館借書|Can I help you?|Where are the comics?|Upstairs, by the window.|How many can I borrow?|Up to five at a time.|I'll take these two.
餐廳訂位|How many people are coming?|A table for four, please.|What time would you like?|Around seven tonight.|May I have your name?|It's Lee.
問路|You look lost. Need help?|How do I get to the park?|Go straight and turn left.|At the traffic light?|Yes, just past the bank.|Thanks for your help!
買衣服|What size do you wear?|Usually a medium.|How about this jacket?|Do you have it in blue?|Yes, here you go.|Can I try it on?
分配家事|Can you help me clean up?|Sure. What should I do?|Could you wash the dishes?|Okay. Can you take out the trash?|Of course!|Let's get started.
機場報到|May I see your passport?|Here you are.|Any bags to check?|Just this suitcase.|Window or aisle?|A window seat, please.
飯店入住|Welcome! How can I help?|I'd like to check in.|What name is the booking under?|It's under Chen.|Here's your key. Room six.|What time is breakfast?
打電話找人|Hello, this is Hana.|Hi, is Ben there?|He's out. Can I take a message?|Please ask him to call me back.|Who's calling?|It's Sam from school.
課堂提問|Any questions?|Could you repeat that, please?|Read the first two pages.|Do we need to take notes?|Just write down the main ideas.|Got it. Thanks!
遺失物品|What did you lose?|I lost my wallet.|What does it look like?|It's small and brown.|Is this yours?|Yes! Thank you so much.
咖啡店客製飲料|What can I get you?|A latte, please.|Hot or iced?|Iced, with oat milk, please.|What size?|Medium, thanks.
工作會議改期|Can we move our meeting?|Sure. Is tomorrow okay?|I'm busy in the morning.|How about after lunch?|Two works for me.|I'll update the calendar.
退換商品|What's wrong with the shoes?|They're too tight.|Do you have the receipt?|Yes, here it is.|Would you like a refund?|Could I get a larger size instead?
邀朋友運動|Want to play tennis?|Sure! When?|Saturday morning.|Where should we meet?|At the school gate.|I'll bring the rackets.
郵局寄件|Where is this package going?|It's going to Japan.|How soon should it arrive?|By next Friday, please.|Would you like tracking?|Yes, please.
照顧寵物|Can you feed my cat tonight?|Sure. Where's the food?|In the kitchen cabinet.|How much should I give her?|Just half a cup.|I'll change her water too.
網路故障|What seems to be the problem?|I can't connect to the internet.|When did it start?|About an hour ago.|Have you restarted your router?|Yes, but it still doesn't work.
關心朋友|You seem quiet today.|I'm a little nervous.|What's on your mind?|I have a test tomorrow.|Want to study together?|That would really help.
搭計程車|Where to?|The train station, please.|Which entrance?|The east entrance.|Do you have any luggage?|Just my backpack.
剪頭髮|How would you like your hair cut?|Just a trim, please.|How much should I take off?|About two centimeters.|Would you like a wash too?|Yes, please.
訂票看電影|Which movie would you like to see?|The new comedy, please.|How many tickets?|Two for the evening show.|Where would you like to sit?|In the back row, please.
鄰居溝通|Is everything okay?|Could you turn the music down?|Sorry! Is it too loud?|Yes, I have an early class.|I'll use my headphones.|Thanks for understanding.
便利商店取貨|How can I help you?|I'm here to pick up a package.|What's your last name?|It's Wang.|May I see your ID?|Sure, here it is.
面試自我介紹|Tell me about yourself.|I'm a student who loves art.|Why do you want this job?|I enjoy working with people.|When can you start?|I can start next Monday.
尋求協助|Do you need help?|Yes, my friend fell down.|Where are you?|We're near the park entrance.|Should I call an ambulance?|Yes, please stay with us.`.split('\n').map(row=>row.split('|'));
// Kokoro v1.0, af_heart at 0.91 speed. Keys are the first 12 SHA-256 hex digits of each line.
const clips={
 "What would you like?": "c2c8f141d8d1",
 "Anything to drink?": "f1c17a5ab38a",
 "For here or to go?": "119cec8e35fb",
 "Hi, I'm Hana. What's your name?": "ed8e86f503a2",
 "Are you new here?": "40823c4d63a8",
 "Want to sit with me?": "edb049620470",
 "Where are you headed?": "835a4c84cebc",
 "Take the number five bus.": "12510f8135c9",
 "Right across the street.": "d0109069b2b8",
 "Did you find everything?": "7ad785367501",
 "Do you need a bag?": "780c20aea46d",
 "Cash or card?": "77683a582154",
 "It's pouring outside!": "4d9e23a0279e",
 "How about a movie instead?": "ea9f95bb322d",
 "Let's meet at two.": "139590c1f08b",
 "How can I help you?": "f7e48a90d5d7",
 "Do you have an appointment?": "703d608793e8",
 "We have one at three.": "8314069f9213",
 "Can I help you?": "1f24795de945",
 "Upstairs, by the window.": "33af05f93fd5",
 "Up to five at a time.": "8947e95b768e",
 "How many people are coming?": "6da6135d1004",
 "What time would you like?": "11e66e6586db",
 "May I have your name?": "fdf489e42aaa",
 "You look lost. Need help?": "cd72f1b148a7",
 "Go straight and turn left.": "a9f5a974c8a7",
 "Yes, just past the bank.": "c6ca57647f30",
 "What size do you wear?": "f2851d4bfec2",
 "How about this jacket?": "cee4c9a779ea",
 "Yes, here you go.": "04edd4be9354",
 "Can you help me clean up?": "5e900d389a7a",
 "Could you wash the dishes?": "348a119c0804",
 "Of course!": "ebc110388e37",
 "May I see your passport?": "2dcc6def8729",
 "Any bags to check?": "e06cfd9ffde6",
 "Window or aisle?": "821649ef1f22",
 "Welcome! How can I help?": "88d5ce54a4ff",
 "What name is the booking under?": "bcf0136e8ef6",
 "Here's your key. Room six.": "fc01df856f85",
 "Hello, this is Hana.": "b51629182ebb",
 "He's out. Can I take a message?": "591f9da7e91c",
 "Who's calling?": "530ccb4f2001",
 "Any questions?": "31a435f0b10a",
 "Read the first two pages.": "e2c0171c6325",
 "Just write down the main ideas.": "39e18ae12f91",
 "What did you lose?": "bacc82ba2cf3",
 "What does it look like?": "72198d339b1c",
 "Is this yours?": "6312babaaaaf",
 "What can I get you?": "86d8022d07d4",
 "Hot or iced?": "409027a4e9b0",
 "What size?": "25b767af3174",
 "Can we move our meeting?": "967e14d00eec",
 "I'm busy in the morning.": "16a2472a8aaa",
 "Two works for me.": "bf9ed62c26a8",
 "What's wrong with the shoes?": "f4c4346d1231",
 "Do you have the receipt?": "0fd46e18154f",
 "Would you like a refund?": "73b98f8d25a3",
 "Want to play tennis?": "87561c57c0d7",
 "Saturday morning.": "eba91164e85d",
 "At the school gate.": "fa2c5ff2877e",
 "Where is this package going?": "0556194ec7a4",
 "How soon should it arrive?": "683b533d2562",
 "Would you like tracking?": "6519a3bc9a59",
 "Can you feed my cat tonight?": "a8634c3f659b",
 "In the kitchen cabinet.": "0990778e0a29",
 "Just half a cup.": "43bf13a8e062",
 "What seems to be the problem?": "04a535e1dca7",
 "When did it start?": "fa5c931819fd",
 "Have you restarted your router?": "265c741f8a27",
 "You seem quiet today.": "96a44fcf4331",
 "What's on your mind?": "a3e9a84f1ff9",
 "Want to study together?": "4c351a692737",
 "Where to?": "3c418889218a",
 "Which entrance?": "5ec0fc6d71f5",
 "Do you have any luggage?": "2343b90987b7",
 "How would you like your hair cut?": "2d520c19a818",
 "How much should I take off?": "34287dc367e3",
 "Would you like a wash too?": "aa4acd1cb20a",
 "Which movie would you like to see?": "93675689b039",
 "How many tickets?": "5ac09698894e",
 "Where would you like to sit?": "ee541faf47df",
 "Is everything okay?": "b231225bfcc0",
 "Sorry! Is it too loud?": "d8826602e615",
 "I'll use my headphones.": "7a50d5e699a9",
 "What's your last name?": "3d7d7a47474e",
 "May I see your ID?": "90c72964f343",
 "Tell me about yourself.": "4f2a069fe13c",
 "Why do you want this job?": "54bb03e0bc4e",
 "When can you start?": "911350f9841d",
 "Do you need help?": "640b1b7f1892",
 "Where are you?": "0217318f31fe",
 "Should I call an ambulance?": "0c7f45ccce77",
 "Of course.": "404cba15a4ac",
 "No problem. Maybe another time!": "d2824aed04c8",
 "Let's keep looking.": "e4ae8aa97831",
 "Would four be better?": "78579af15dbb",
 "Which one would you prefer?": "334ec9e6100f",
 "Could you clarify?": "a791616b98b4",
 "I'll bring it to your table.": "0bd14604fb8a",
 "I'll pack it for you.": "069df60b9bc5",
 "I'll get your change.": "22e542f63f16",
 "Please tap your card.": "eff24692455c",
 "Please tap your phone.": "a5da024e5bb6",
 "An aisle seat it is.": "8320116b9230",
 "A window seat it is.": "ddbc0b905de3",
 "I'll process the refund.": "b183260ca31b",
 "Let's find a pair that fits.": "e0c4c93f6ff7",
 "Hot it is.": "1d6fe96ea271",
 "Iced it is.": "3adf5858e250",
 "Just the food, then.": "2123d2f76c65",
 "I will find you a seat.": "00aa7e63a3f6",
 "Could you tell me your preference?": "3c929117990a",
 "What would you prefer?": "05ae26618952",
 "Thanks for talking with me!": "8823fb3770f6",
 "Sorry, could you try that again?": "8bf6744eed9f",
 "One tea.": "0597ba9c4fba",
 "One coffee.": "7aa45cfbc38c",
 "One juice.": "a6d9733e2fc7",
 "One water.": "ad7bc43a33be",
 "One milk.": "a1e6557225f1",
 "One soda.": "52bfe2eb039e",
 "One latte.": "672378ed56f4"
};
const today = () => Math.floor((Date.now()+8*3600000)/86400000)%scenes.length;
// One intent vocabulary per turn, ordered like scenes. Match whole words only.
const intents=`sandwich|toast|burger|eggs?|pancakes?|salad|omelet|bagel|waffles?|noodles?|rice|bacon|muffin;tea|coffee|juice|water|milk|soda|cola|nothing|no|coke|latte;here|go|away|out|takeout|takeaway|inside
name|call me|i am|this is|nice to meet;yes|no|new|first|just moved|been here;sure|yes|no|thanks|love to|okay
station|park|school|airport|downtown|hospital|museum|mall|home|library|hotel;where|stop|catch|board;thank|thanks|great|got it
yes|no|everything|couldn t find;yes|no|own|bag|please;cash|card|credit|debit|apple pay|mobile
yes|no|cancel|postpone|move|reschedule|rain check|stay home;time|when|sure|sounds|yes|no|movie;see you|okay|great|fine|works|later|sure
doctor|appointment|sick|hurt|fever|cough|checkup;yes|no|today|walk in|opening;works|fine|okay|great|yes|perfect|thanks
comics?|books?|find|looking|where;how many|limit|borrow;take|thanks|thank|borrow
table|people|two|three|four|five|six|one|party|eight|seven|[0-9]+;tonight|noon|evening|o clock|seven|eight|six|five|[0-9]+;name|it s|i am|lee|under
park|lost|directions|find|where;light|turn|left|intersection;thanks|thank|got it
small|medium|large|size|extra|[0-9]+;blue|red|green|black|white|color|like|nice|pink|yellow;try|fits|take it|how much|thanks
sure|yes|what|okay|help;okay|trash|garbage|sure|can you;start|thanks|great|let s
here|sure|passport|yes;one|two|none|no|bag|suitcase|just;window|aisle|either|preference
check in|booking|reservation|room;under|name|chen|it s|i am;breakfast|time|thank|thanks
ben|speak|talk;call|message|tell|ask;sam|it s|this is|name|i am
repeat|again|yes|question|slower;notes|write|need|should;thanks|thank|got it|okay|understand
wallet|lost|missing;small|big|brown|black|leather|red|blue|green|pink|large;yes|mine|thank|thanks
latte|coffee|tea|cappuccino|mocha|espresso|americano|water;hot|iced|cold|ice;medium|small|large|regular|tall
tomorrow|sure|yes|when|okay;afternoon|lunch|two|later|[0-9]+;calendar|update|see you|great|okay|invite
tight|small|big|fit|size|loose;yes|here|receipt|sure;refund|larger|smaller|exchange|size|money back|pair
when|sure|yes|okay|love to;where|meet|place;bring|racket|see you|okay|great
japan|to|china|taiwan|korea|canada|australia|america|england;by|week|day|soon|tomorrow|express;yes|no|please|thanks
food|where|sure|yes;how much|amount|give|feed;water|okay|sure|got it
internet|connect|network|wi fi|wifi|offline|slow;ago|since|morning|yesterday|today|hour|minutes;yes|no|already|still|work|tried
nervous|worried|anxious|stressed|scared|tired|upset;test|exam|quiz|school|tomorrow;help|sure|yes|thanks|thank|love to
station|airport|hotel|street|road|park|downtown;east|west|north|south|main|front|back;yes|no|just|bag|backpack|suitcase
trim|short|cut|bangs|layers;centimeters?|inches|inch|little|ends|two|half|[0-9]+;yes|no|please|thanks
comedy|movie|film|action|drama|horror;one|two|three|four|five|six|tickets?|[0-9]+;back|front|middle|center|aisle|row
music|loud|quiet|noise|volume;yes|class|sleep|early|study|work;thank|thanks|appreciate
package|parcel|pick up|collect;wang|name|it s|i am;here|sure|yes|id
student|work|study|love|like|experience|i am;enjoy|because|love|like|experience|learn|people;start|monday|week|tomorrow|today|immediately|anytime
help|friend|fell|hurt|yes|accident;at|near|entrance|park|by|on;yes|no|please|stay|call`.split('\n').map(x=>x.split(';'));
function meaning(i,n,raw){
 const s=raw.toLowerCase().replace(/[’']/g,"'").replace(/i'm/g,'i am').replace(/[^a-z0-9]+/g,' ').trim();
 const has=p=>new RegExp('(?:^| )(?:'+p+')(?: |$)').test(s);
 if(has('repeat|say that again|pardon|come again|slower|didn t catch that')&&!(i===14&&n===0))return {retry:true,line:'Of course.'};
 const no=has('no|nope|not|don t|can t|cannot|rather not|won t|maybe another time|i ll pass|unable to|too busy');
 const key=i+'-'+n;
 if(['1-2','4-1','10-0','17-0','19-0','21-0','23-2'].includes(key)&&no&&!has('no problem|no worries|why not|can t wait|can t say no'))return {end:true,line:'No problem. Maybe another time!'};
 if(key==='15-2'&&no)return {end:true,line:"Let's keep looking."};
 if(key==='5-2'&&no)return {retry:true,line:'Would four be better?' ,replace:true};
 // Resolve self-corrections before identifying the selected option.
 const choice=s.split(/\b(?:actually|i mean|make that|on second thought|but)\b/).pop().trim();
 const menus={
  '0-1':{'tea':'tea','coffee':'coffee','juice':'juice','water':'water','milk':'milk','soda|cola|coke':'soda','latte':'latte'},
  '0-2':{'here|inside|dine in|eat in|stay':'here','to go|take ?out|take ?away|away|go':'away'},
  '3-2':{'cash|bills?|coins?':'cash','card|credit|debit|visa|mastercard':'card','apple pay|phone|mobile':'phone'},
  '11-2':{'window|view':'window','aisle|isle':'aisle'},
  '16-1':{'hot|warm':'hot','iced|cold|ice':'iced'},
  '18-2':{'refund|money back':'refund','larger|smaller|exchange|bigger|different size|another pair':'exchange'}
 };
 if(menus[key]){
  const picked=new Set(),refused=new Set();
  for(const [pattern,value] of Object.entries(menus[key])){
   for(const m of choice.matchAll(new RegExp('\\b(?:'+pattern+')\\b','g'))){
    const before=choice.slice(0,m.index);
    const negative=/(?:^| )(?:no|not|don t|can t|without|rather than|instead of|avoid|never)(?: (?:a|any|the|my|want|like|use|pay|by|with|have|take|to|sit|at|in|an|some|it|is|for|me|prefer|would|do|need|accept)){0,6} $/.test(before);
    (negative?refused:picked).add(value);
   }
  }
  if(picked.size>1)return {retry:true,line:'Which one would you prefer?',replace:true};
  if(picked.size===1){
   const [v]=picked;
   if(refused.has(v))return {retry:true,line:'Could you clarify?',replace:true};
   if(key==='0-1')return {line:'One '+v+'.'};
   const responses={here:"I'll bring it to your table.",away:"I'll pack it for you.",cash:"I'll get your change.",card:'Please tap your card.',phone:'Please tap your phone.',aisle:'An aisle seat it is.',window:'A window seat it is.',refund:"I'll process the refund.",exchange:"Let's find a pair that fits.",hot:'Hot it is.',iced:'Iced it is.'};
   return {line:responses[v]};
  }
  if(key==='0-1'&&has('nothing|no thanks|no thank you|just the food|i m good|i am good|i ll pass|no|nope')&&!refused.size)return {line:'Just the food, then.'};
  if(key==='11-2'&&has('either|no preference'))return {line:'I will find you a seat.'};
  if(key==='18-2'&&/^(yes|sure|yes please)$/.test(s))return {line:"I'll process the refund."};
  return {retry:true,line:'Could you tell me your preference?',replace:true};
 }
 if(key==='0-0'&&no)return {retry:true,line:'What would you prefer?' ,replace:true};
 if(has('no problem|why not|can t wait')&&['1-2','4-1','10-0','17-0','19-0','21-0','23-2'].includes(key))return {line:n===2?'Thanks for talking with me!':''};
 if(has(intents[i][n])||(['1-0','7-2','12-1','13-2','28-1'].includes(key)&&/^[a-z]{2,15}$/.test(s)))return {line:n===2?'Thanks for talking with me!':''};
 return {retry:true,line:"Sorry, could you try that again?"};
}
class HanaTalk extends HTMLElement {
 connectedCallback(){
  this.innerHTML=`<style>
  hana-talk{display:block;background:#fffdf8;border:1px solid #eadccd;border-radius:24px;padding:clamp(14px,3vw,32px);color:#503c32;margin:18px auto;max-width:850px}
  hana-talk header,hana-talk footer{display:flex;flex-wrap:wrap;align-items:center;gap:12px;background:none;position:static;padding:0}
  hana-talk img{width:76px;height:76px;object-fit:cover;border-radius:50%;background:#fcebd7}
  hana-talk select{font:inherit;font-weight:bold;color:inherit;background:white;border:1px solid #dccdc1;border-radius:12px;padding:9px;max-width:100%}
  hana-talk article{width:84%;box-sizing:border-box;border-radius:18px 18px 18px 3px;padding:14px 18px;background:#ffedeb;color:#a42a35;margin:18px 0}
  hana-talk article+article{margin-left:auto;background:#e8f3ff;color:#155598;border-radius:18px 18px 3px}
  hana-talk article.active{outline:2px solid;outline-offset:3px}
  hana-talk strong{display:block;font-size:clamp(21px,3vw,29px);line-height:1.35;margin-top:5px}
  hana-talk output{display:block;font-weight:bold;margin:16px 0}
  hana-talk [hidden]{display:none!important}
  </style>
  <header><img alt="花娜" src="art/breeds/maine-coon.webp"><div><small>花娜陪你說英語 · 每日一境</small><br>
  <select aria-label="選擇生活情境">${scenes.map(([name],i)=>`<option>${i===today()?'今日 · ':''}${name}</option>`).join('')}</select></div></header>
  <article>花娜 Hana <strong lang="en"></strong></article>
  <article>換你說 · 也可以自由回答<strong lang="en"></strong></article>
  <div data-heard></div><output aria-live="polite"></output>
  <form data-text style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
   <input type="text" lang="en" aria-label="打字回答" placeholder="也可以打英文回答，不需開麥克風" autocomplete="off" maxlength="180" required style="min-width:0;flex:1 1 230px;font:inherit;padding:10px;border-radius:12px;border:1px solid #dccdc1">
   <button class="btn btn-ghost" type="submit">送出回答</button>
  </form>
  <label style="display:block;margin:12px 0"><input type="checkbox"> 語意接話（瀏覽器可能傳送語音至辨識服務）</label><footer><button class="btn btn-primary">開始會話</button><button class="btn btn-ghost">再聽一次</button><button class="btn btn-ghost">下一句</button><button class="btn btn-ghost">下一個情境 →</button></footer>
  <p style="font-size:14px;line-height:1.6">允許麥克風後，聽完紅句後，用自己的話回答或跟著藍句說，停頓後自動換輪。預設僅在本機偵測音量。勾選語意接話後，花娜會依情境辨認常見說法。打字回答也能練習語意，無須開啟麥克風。本站不保存錄音或逐字稿。環境吵雜時建議戴耳機。</p>`;
  const select=this.querySelector('select'), [start,again,next,more]=this.querySelectorAll('footer button');
  const mode=this.querySelector('[type=checkbox]');
  mode.disabled=!(window.SpeechRecognition||window.webkitSpeechRecognition);
  if(mode.disabled)mode.parentNode.append(' · 此瀏覽器僅支援音量模式');
  const form=this.querySelector('[data-text]');
  form.onsubmit=e=>{
   e.preventDefault();
   const field=form.querySelector('input'),raw=field.value.trim();
   if(!raw)return;
   if(this.done){this.round=0;this.done=false;this.draw('')}
   this.stop();
   const result=meaning(select.selectedIndex,this.round,raw);
   field.value='';
   this.querySelector('[data-heard]').textContent='你的回答「'+raw+'」';
   this.done=!result.retry&&(result.end||this.round===2);
   if(!this.done&&!result.retry)this.round++;
   this.draw(this.done?'會話結束！可輸入第一句重新開始。':result.retry?'再試一次，或參考藍色提示。':'請繼續回答。');
   const line=this.querySelector('strong');
   if(result.line)line.textContent=result.replace||this.done?result.line:result.line+' '+line.textContent;
  };
  select.selectedIndex=today();
  select.onchange=()=>{this.stop();form.reset();this.querySelector('[data-heard]').textContent='';this.round=0;this.draw('準備好了就開始吧！')};
  start.onclick=()=>this.running?this.pause():this.begin();
  again.onclick=()=>this.running?this.play():this.begin();
  next.onclick=()=>this.advance();
  more.onclick=()=>{select.selectedIndex=(select.selectedIndex+1)%scenes.length;select.onchange()};
  this.hide=()=>{if(document.hidden)this.pause()};
  document.addEventListener('visibilitychange',this.hide);
  window.addEventListener('pagehide',this.leave=()=>this.pause());
  this.homework=this.parentNode.querySelector('#hwrec-speak');
  this.homework?.addEventListener('click',this.leave,true);
  select.onchange();
 }
 disconnectedCallback(){
  this.stop();
  document.removeEventListener('visibilitychange',this.hide);
  window.removeEventListener('pagehide',this.leave);
  this.homework?.removeEventListener('click',this.leave,true);
 }
 draw(message,active=-1){
  const row=scenes[this.querySelector('select').selectedIndex];
  this.querySelectorAll('article').forEach((a,i)=>{
   a.classList.toggle('active',active===i);
   if(i||active!==1)a.querySelector('strong').textContent=row[1+2*this.round+i];
  });
  this.querySelector('output').textContent=(this.round+1)+' / 3　'+message;
  const [start,again,next,more]=this.querySelectorAll('footer button');
  const mode=this.querySelector('[type=checkbox]');
  this.querySelector('[data-text]').hidden=!!this.running;
  mode.disabled=this.running||!(window.SpeechRecognition||window.webkitSpeechRecognition);
  start.textContent=this.running?'停止會話':this.done?'再練一次':this.round?'繼續會話':'開始會話';
  again.hidden=next.hidden=!this.running;
  more.hidden=this.running;
  next.textContent=this.round===2?'完成':'下一句';
 }
 clear(){
  this.token={};
  if(this.rec){try{this.rec.abort()}catch{}this.rec=null}
  clearTimeout(this.timer);
  clearInterval(this.poll);
  if(this.voice){this.voice.onended=this.voice.onerror=null;this.voice.pause();this.voice=null}
  this.stream?.getTracks().forEach(t=>t.enabled=false);
 }
 stop(){
  this.clear();
  this.running=this.done=false;
  this.stream?.getTracks().forEach(t=>t.stop());
  this.ctx?.close().catch(()=>{});
  this.stream=this.ctx=this.analyser=null;
 }
 pause(){if(this.running){this.stop();this.draw('已停止收音，可以從這一輪繼續。')}}
 async begin(){
  if(this.done){this.round=0;this.querySelector('[data-heard]').textContent=''}
  this.stop();
  this.running=true;
  if(this.querySelector('[type=checkbox]').checked){this.play();return}
  const id=this.token;
  this.draw('正在準備麥克風…');
  try{
   this.ctx=new (window.AudioContext||window.webkitAudioContext)();
   this.ctx.resume().catch(()=>{});
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
   if(id!==this.token){stream.getTracks().forEach(t=>t.stop());return}
   this.stream=stream;
   this.analyser=this.ctx.createAnalyser();
   this.ctx.createMediaStreamSource(stream).connect(this.analyser);
  }catch{if(id!==this.token)return;this.analyser=null}
  this.play();
 }
 advance(){
  if(this.round===2){this.stop();this.done=true;this.draw('會話結束！試試看換個答案再說一次。');return}
  this.round++;
  this.play();
 }
 play(reply="",replace=false,end=false){
  this.clear();
  const id=this.token;
  this.draw('聽花娜說…',0);
  const line=this.querySelector('strong');
  if(reply)line.textContent=replace?reply:reply+' '+line.textContent;
  const finish=failed=>{
   if(id!==this.token||settled)return;
   settled=true;
   clearTimeout(this.timer);
   if(failed&&this.voice)this.voice.pause();
   this.voice=null;
   if(end){this.stop();this.done=true;this.draw('會話結束！可以換個答案再試。');line.textContent=reply;return}
   this.timer=setTimeout(()=>this.listen(failed),350);
  };
  let settled=false;
  try{
   const parts=replace?[reply]:[reply,scenes[this.querySelector('select').selectedIndex][1+2*this.round]].filter(Boolean);
   const playNext=()=>{
    if(id!==this.token||settled)return;
    if(!parts.length){finish(false);return}
    const src=clips[parts.shift()];
    if(!src){finish(true);return}
    const audio=this.voice=new Audio('audio/hana/'+src+'.mp3');
    audio.onended=playNext;
    audio.onerror=()=>finish(true);
    audio.play().catch(()=>finish(true));
   };
   this.timer=setTimeout(()=>finish(true),20000);
   playNext();
  }catch{finish(true)}
 }
 recognize(prefix){
  const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Engine||!this.querySelector('[type=checkbox]').checked)return false;
  const id=this.token;
  let rec;
  const valid=()=>id===this.token&&this.rec===rec;
  const fallback=()=>{
   if(!valid())return;
   this.rec=null;
   try{rec.abort()}catch{}
   this.stop();
   this.draw('辨識服務無法使用。可改用打字回答，或取消勾選後用音量接話。');
  };
  try{
   rec=this.rec=new Engine();
   rec.lang='en-US';rec.interimResults=false;rec.continuous=false;
   rec.onstart=()=>{if(valid())this.draw(prefix+'正在聽，可以用自己的話回答。',1)};
   rec.onerror=e=>{
    if(!valid())return;
    if(e.error==='no-speech'){this.pause();this.draw('沒聽到聲音，準備好再繼續。');return}
    fallback();
   };
   rec.onend=fallback;
   rec.onresult=e=>{
    if(!valid())return;
    this.rec=null;
    const raw=e.results?.[0]?.[0]?.transcript?.trim()||'';
    const result=meaning(this.querySelector('select').selectedIndex,this.round,raw);
    this.querySelector('[data-heard]').textContent='聽到你說「'+raw+'」';
    if(result.retry){this.play(result.line,result.replace);return}
    if(result.end||this.round===2)this.play(result.line,true,true);
    else{this.round++;this.play(result.line)}
   };
   this.draw('準備聆聽…',1);
   this.timer=setTimeout(()=>{if(valid())this.pause()},45000);
   rec.start();return true;
  }catch{fallback();return true}
 }
 listen(failed){
  const prefix=failed?'無法播放，請先看紅句。':'';
  if(this.recognize(prefix))return;
  const track=this.stream?.getAudioTracks()[0];
  if(!this.analyser||this.ctx.state!=='running'||track?.readyState!=='live'){
   this.draw(prefix+'無法自動收音，說完請按「'+(this.round===2?'完成':'下一句')+'」，或停止會話後打字回答。',1);return;
  }
  track.enabled=true;
  this.draw(prefix+'正在聽，慢慢說就好。',1);
  const samples=new Float32Array(this.analyser.fftSize);
  let count=0,last=0,spoken=false;
  this.poll=setInterval(()=>{
   this.analyser.getFloatTimeDomainData(samples);
   let sum=0;
   for(const x of samples)sum+=x*x;
   const now=performance.now();
   if(Math.sqrt(sum/samples.length)>.022){
    last=now;
    if(++count>=3&&!spoken){spoken=true;this.draw('聽到你了！說完停一下就好。',1)}
   }else if(!spoken)count=0;
   if(spoken&&now-last>1450)this.advance();
  },60);
  this.timer=setTimeout(()=>{this.stop();this.draw('先休息一下，準備好可以再試。')},45000);
 }
}
customElements.define('hana-talk',HanaTalk);
})();
