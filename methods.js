/* 英語教學法專區（老師後台「🎓 教學法」分頁）
   影片：American English（美國國務院）× Diane Larsen-Freeman「Language Teaching Methods」系列，共 6 支，1990 年製作。
   摘要與字幕重點為本站重新撰寫（中英對照改寫），不是逐字稿；影片播放器自帶 YouTube 字幕（英文自動字幕）。
   資料與畫面放同一檔：新增方法只改 METHODS 陣列。 */
(function(){
const PLAYLIST = "https://www.youtube.com/playlist?list=PL7BlTIDdOgZJhim70umCX0sAJFOtMRnda";

const METHODS = [
 { id:"alm", vid:"Pz0TPDUz3FU", dur:"23:12", icon:"🗣️",
   en:"Audio-Lingual Method (ALM)", zh:"聽說教學法", tag:"習慣養成・句型操練",
   origin:"1940s–60s，源自結構語言學＋行為主義（Skinner）。示範教師：Michael Jerald。",
   gist:"把語言當成「習慣」：老師示範、學生反覆模仿，直到句型自動化。影片用「吸塵器推銷員」對話，從聽 → 跟讀 → 角色互換 → 文法句型操練，最後才給學生看文字。",
   teacher:"示範者（model）與指揮者：提供正確語言、即時糾錯、給正向增強。",
   student:"模仿者：聽、重複、記憶對話，跟著老師的節奏操練。",
   steps:["老師先把對話演兩遍（兩個角色都由老師演），學生只聽","全班逐句跟讀；分組、分半班、個別輪流重複","遇到卡住的句子用「倒推式練習」backward build-up：從句尾開始，一段一段往前加","對話換角色、請志願者上台演","句型替換練習：single-slot substitution drill（the cleanest → the prettiest / the greenest…）","問答操練 question-and-answer drill","最後才讓學生看到書面對話；回家作業＝背熟＋拿去「推銷」"],
   principles:["語言學習＝習慣形成：重複越多，習慣越強（overlearning → automaticity）","要預防錯誤，因為錯誤會養成壞習慣","口語優先於書寫（speech is more basic than writing）","老師常說 good／very good＝正向增強 positive reinforcement"],
   techniques:["Dialogue memorization 對話背誦","Backward build-up drill 倒推式練習","Substitution drill 替換練習","Question-and-answer drill 問答練習","Chain / choral repetition 全班或分組跟讀"],
   pros:"短時間內建立準確的發音與基本句型，適合初學與大班。",
   cons:"偏機械、缺少真實溝通；學生背得出但不一定會變化使用。",
   subs:[["①","Larsen-Freeman 介紹整個系列：六種方法、以「房子」為共同主題；呼籲看的時候保持開放心態——別因為班級太大就先否定，要問『我能怎麼改編？』","Series intro: six methods, one shared theme (a house). Stay open; ask how a technique could be adapted, not whether it fits perfectly."],
         ["②","老師演出推銷員與家庭主婦的對話，學生先不開口只聽","The teacher models the whole salesman–housewife dialogue; students only listen first."],
         ["③","逐句跟讀，換組別、換個人重複；卡住的長句用倒推式練習","Choral and individual repetition; a stubborn line is rebuilt from the end backward."],
         ["④","學生上台角色扮演；文法練習：Would you like to have the cleanest house in town? → prettiest / greenest","Volunteers act it out; then a grammar drill swapping one word in the pattern."],
         ["⑤","直到操練結束才給學生看文字；作業是背熟並把吸塵器「賣給別人」","Print appears only at the very end; homework: memorize it and try to sell the vacuum cleaner."],
         ["結尾講解","Larsen-Freeman：老師是語言榜樣；學習＝習慣；防錯；overlearning 帶來自動化；good 是增強；口語先於書寫","Analysis: teacher as model; habit formation; error prevention; overlearning; reinforcement; speech before writing."]],
   quiz:[["ALM 為什麼要預防學生犯錯？","因為錯誤會被重複而形成壞習慣（行為主義）。"],["什麼是 backward build-up drill？","從句尾開始、一段一段往前加，直到能流暢說出整句。"],["為什麼最後才給學生看文字？","主張口語比書寫更基本，先靠聽與說建立語感。"]],
   discuss:[["Where would drilling still be useful in your own class?","在你的班上，哪些內容適合用操練？（例如固定句型、發音、課文背誦）"],["How could you make a drill less mechanical?","怎麼讓操練不那麼機械？（加情境、角色、遊戲）"]]},

 { id:"cll", vid:"tx_we_P3Pic", dur:"20:53", icon:"🤝",
   en:"Community Language Learning (CLL)", zh:"社群語言學習法", tag:"安全感・學習者為中心",
   origin:"Charles A. Curran，1970s，源自諮商心理學（Counseling-Learning）。",
   gist:"把學生當成「完整的人」，先建立安全感再學語言。老師像諮商師（counselor），學生決定要學什麼字，老師站在學生後面當「人形電腦」，最後有一段感受回饋。",
   teacher:"諮商師／語言顧問（counselor）：理解學生感受、提供目標語、不威脅。",
   student:"主動的學習者：決定說什麼、要練哪些字，並為自己的學習負責。",
   steps:["老師先說明今天要做什麼（降低不安）","學生閉眼想像並描述自己的家，有時間限制，快結束時提醒「剩一分鐘」","學生列出描述時需要的字","問字義、練習發音；老師站在學生後面念，不造成壓力","「Human computer」：學生自己選要老師重複哪個字，隨時能『關機』","學生用新字造句；老師以重述（recast）方式自然更正，不直接指錯","最後回饋時間：說說今天的感受與學習"],
   principles:["學習者的安全感是學習的前提（security）","學生主動投入、自己產出想學的語言（assert, invest）","老師的『權威』可能造成威脅，所以站在後面","錯誤用不具威脅的方式更正","接納每個學生是完整的人（whole person），也學習『如何學』"],
   techniques:["Human computer 人形電腦","Recast 重述式更正","Feedback session 感受回饋","Time limit 時限（增加安全感）","Student-generated vocabulary 學生自選字彙"],
   pros:"低焦慮、學生有掌控感、詞彙來自學生真實需求，適合小班或焦慮型學生。",
   cons:"較依賴老師的語言與帶領能力；不易系統化覆蓋文法，學生會擔心「文法在哪裡」（影片中就有學生問）。",
   subs:[["①","老師告訴學生今天的流程，讓學生知道會發生什麼","Teacher announces the lesson plan so students feel secure."],
         ["②","想像並描述自己的家（有時間限制），再列出需要的字","Students visualize and describe their homes under a time limit, then list words they need."],
         ["③","學生問字義、練發音；老師站在後面念；學生挑要重複的字（人形電腦）","Meaning and pronunciation practice; teacher stands behind; students control the 'human computer'."],
         ["④","用新字造句，老師用重述更正","Students build sentences; the teacher recasts to correct non-threateningly."],
         ["⑤","回饋討論：學生說放鬆、字彙從同學身上學到、也有人問文法在哪裡","Debrief: students feel relaxed and learn vocabulary from peers; one asks where the grammar is."],
         ["結尾講解","安全感、時限、學生負責、老師站後面、人形電腦、非威脅更正、回饋＝被接納","Analysis: security, time limits, learner responsibility, teacher behind, human computer, accepted as whole persons."]],
   quiz:[["Human computer 是什麼？","學生決定要老師重複哪個字／句，像控制電腦的開關。"],["為什麼老師站在學生後面？","老師的權威和優勢可能讓人有壓力，站後面能減輕威脅。"],["最後的回饋時間有什麼用？","讓學生被理解與接納，也反思自己的學習。"]],
   discuss:[["What makes students feel safe or unsafe in your class?","什麼會讓你的學生在課堂上覺得安全或不安全？"],["Is it realistic to let students choose the vocabulary?","在你的教學脈絡中，讓學生自選字彙可行嗎？"]]},

 { id:"tpr", vid:"YuS3ku-PSL8", dur:"14:41", icon:"🏃",
   en:"Comprehension Approach / Total Physical Response (TPR)", zh:"理解式教學法／全身反應教學法", tag:"先聽懂・動作回應",
   origin:"James Asher，1960s–70s；Comprehension Approach 強調『先理解、後說話』。",
   gist:"學生先靠聽老師的指令並用動作回應，不被要求開口。影片中的清潔房子指令（sweep、scrub、dust、vacuum、wipe）逐漸變長、變複雜，並加入 carefully／quickly 副詞。",
   teacher:"指令發出者，控制難度與節奏。",
   student:"聽、做動作；準備好之後才開始說，並且是先下指令給別人。",
   steps:["老師示範動作並說指令，學生跟著做","指令逐步變長：片語 → 連續動作 → 加副詞（carefully／quickly）","改變指令順序、組合新搭配，避免學生只是背固定流程","學生互相下指令：『Sonia wipe the counter… stop wiping』","用簡單提問（Who likes to clean the house？）自然帶入說話","發字彙講義作為作業，下一堂換學生彼此下指令"],
   principles:["意義可以透過動作傳達；身體回應能增強記憶","難度逐步增加，但不要太快，讓學生有成就感（低焦慮促進學習）","更正要不具威脅：重複指令、讓學生自我修正","變換順序、組合新指令，既有趣也確保理解而非背誦","學生一開始說話會出錯，老師要包容；細節文法晚點再處理"],
   techniques:["Imperative drill 指令練習","Role reversal 學生當發令者","Command combination 新組合指令","Action sequence 連續動作","Non-threatening correction 非威脅式更正"],
   pros:"低壓力、易上手、很適合初學者與兒童，也適合教動詞與方位詞。",
   cons:"抽象概念與較複雜的句子不容易用動作表達；長期只靠指令句型範圍有限。",
   subs:[["①","老師帶領做打掃動作，學生跟著動，先不用說話","Students respond physically to the teacher's cleaning commands."],
         ["②","指令從單一動作變成連續動作，並加入 carefully／quickly","Commands grow longer and add adverbs."],
         ["③","學生互相下指令；用 stop + V-ing 讓同學停下動作","Students give each other commands, including stop + V-ing."],
         ["④","簡單提問：誰喜歡打掃？用舉手、指人來回答","Simple questions answered by raising hands and pointing."],
         ["結尾講解","命令句有用；動作增強記憶；循序增難；成就感、低焦慮；非威脅更正；順序要變；說話晚點出現","Analysis: imperatives are useful; movement aids retention; gradual difficulty; success; errors tolerated; speaking comes later."]],
   quiz:[["TPR 為什麼先不要求學生說話？","主張先理解、動作回應，準備好再說，能降低焦慮並累積理解。"],["老師為什麼要改變指令順序？","避免學生背固定流程，確認真的聽懂。"],["學生出錯時老師怎麼處理？","用重複指令等不具威脅的方式，讓學生自我修正。"]],
   discuss:[["Which parts of your curriculum could be taught through actions?","你的課程中哪些內容可以用動作來教？"],["How could TPR work with teenagers?","對青少年怎麼做 TPR 才不會幼稚？（例如任務、遊戲、廚房／實驗指令）"]]},

 { id:"sug", vid:"3rkrvRlty5M", dur:"23:03", icon:"🎼",
   en:"Suggestopedia", zh:"暗示教學法", tag:"放鬆氛圍・音樂・想像",
   origin:"Georgi Lozanov（保加利亞），1970s；強調潛能與放鬆的學習狀態。",
   gist:"透過舒適的教室（音樂、海報、植物）、安心的語氣、想像與角色扮演，降低心理障礙。核心是『音樂演奏會式閱讀』concert phase，之後用遊戲和聽寫活化內容。影片故事是 Sarah 搬進新公寓。",
   teacher:"創造氛圍、帶領想像與演出的『暗示者』，給學生信心。",
   student:"放鬆、投入想像與表演，在遊戲中使用語言。",
   steps:["布置：音樂、海報、植物；老師語氣溫和、讓人安心","學生閱讀 Sarah 搬家的文本，並用想像把自己帶入角色","concert phase：老師配著音樂有感情地朗讀／演出故事，學生放鬆聆聽","再次閱讀並分組表演（志願者演 Sarah，全班念）","用傳球遊戲活化詞彙","簡短聽寫：同樣的字、不同的句子","作業：對照拼字檢查聽寫；睡前輕鬆再讀一遍，回想發音和語調"],
   principles:["學習在愉快、舒適的環境中最有效","溝通有兩個層面：語言訊息＋輔助因素（動作、音樂）；兩者一致學習更好","像聽音樂會般的半被動狀態（pseudo-passive）能破除心理障礙","要用多樣方式活化教材，並避免單調重複（戲劇、遊戲、聽寫）","幻想與遊戲降低學習障礙，暗示『學習是好玩的』"],
   techniques:["Concert reading 音樂朗讀","Dramatization 戲劇演出","Game with a ball 傳球遊戲","Dictation 聽寫","Positive suggestion 正向暗示"],
   pros:"氣氛輕鬆、記憶深刻，特別適合課文記誦、詞彙與朗讀；對焦慮學生友善。",
   cons:"需要準備音樂與場地；較耗時，也需要老師有表演力。",
   subs:[["①","教室布置：音樂、海報、植物，語氣溫和","Pleasant décor, music and a reassuring tone."],
         ["②","文本是 Sarah 搬家的故事，老師引導學生想像","The reading is the story of Sarah moving in; students use imagination."],
         ["③","音樂演奏會 (concert phase)：老師演出故事，學生放鬆聆聽","Concert phase: the teacher acts out the text with music while students relax."],
         ["④","志願者演 Sarah，全班朗讀；傳球遊戲活化詞彙","A volunteer plays Sarah while the class reads; ball game activates vocabulary."],
         ["⑤","聽寫：字彙熟悉、句子是新的；作業是核對拼字並輕鬆再讀","Dictation with familiar words in new sentences; light review as homework."],
         ["結尾講解","氛圍、安心語氣、想像、concert phase、兩個層面、半被動狀態、戲劇與遊戲的活化","Analysis: atmosphere, reassurance, imagination, concert phase, two planes, pseudo-passive state, playful activation."]],
   quiz:[["Suggestopedia 的 concert phase 是什麼？","老師配音樂有感情地朗讀或演出文本，學生放鬆聆聽。"],["『兩個層面』指什麼？","語言訊息本身，加上動作、音樂等輔助因素；兩者一致時學習更好。"],["為什麼要用遊戲和聽寫活化教材？","避免單調重複，並暗示學習是好玩的、降低心理障礙。"]],
   discuss:[["What music or atmosphere could you realistically add?","你能實際加入什麼音樂或教室氛圍？"],["Is relaxation compatible with exam pressure?","放鬆的學習與考試壓力能並存嗎？"]]},

 { id:"sw", vid:"xqLzbLCpack", dur:"17:05", icon:"🧩",
   en:"The Silent Way", zh:"沉默教學法", tag:"自我發現・學生負責",
   origin:"Caleb Gattegno，1960s–70s；用 Cuisenaire rods（彩色積木）與 Fidel charts（發音色彩表）。",
   gist:"老師盡量不示範、不重複，讓學生自己發現、自己修正。影片用積木搭出房子平面圖，並練習介系詞（in front of、between、next to 等）。",
   teacher:"安靜的引導者：用手勢、圖表、黑板、積木提示，不示範語言。",
   student:"主動的語言實驗者：自己建立判斷標準、互相學習、為自己負責。",
   steps:["用學生熟悉的 Fidel 發音表開場（從已知到未知）","用積木搭房子平面圖，學生說出需要的字彙","老師只給必要協助，把引導建構權交給學生","學生描述家具位置，老師用手勢、表格讓學生自己修正","遇到錯誤時，先讓同學／自己找答案","請學生寫出句子，老師據此判斷學到什麼","詢問學生今天學到什麼，作為下一步依據"],
   principles:["語言不是靠『模仿老師』學來的；學生要建立自己的內在標準（inner criteria）","『老師與學生一起工作，學生處理語言』","錯誤是必要而有價值的資訊，顯示學生理解到哪裡","自我修正比直接給答案更能記住","老師沉默＝學生才是練習的人；學生也互相學習","學生回饋（寫句子、口頭說）幫老師決定下一步"],
   techniques:["Cuisenaire rods 彩色積木","Fidel charts 發音色彩表","Silent modeling 沉默引導","Self-correction gestures 手勢引導自我修正","Student feedback 學生回饋"],
   pros:"學生高度專注與自主，特別適合發音、介系詞與結構的探索；錯誤成為教學資料。",
   cons:"沒有示範可能讓初學者挫折；教具和課程設計要事先準備得很好。",
   subs:[["①","先用發音表複習熟悉的音，從已知出發","Starts with a familiar sound-color chart (Fidel)."],
         ["②","用積木搭房子平面圖，學生說出需要的字","Rods used to build a floor plan; students supply the words."],
         ["③","學生描述家具位置，老師用手勢／圖表讓他們自己修正（in front of 不一定是門的方向）","Students describe furniture positions; the teacher prompts self-correction with gestures and charts."],
         ["④","寫句子、說說學到什麼（如 end table、place）","Students write sentences and say what they learned."],
         ["結尾講解","從已知到未知；尊重學生智力；內在標準；錯誤很重要；自我修正；沉默；同儕學習；回饋","Analysis: known → unknown, respect, inner criteria, errors, self-correction, silence, peers, feedback."]],
   quiz:[["Silent Way 的老師真的完全不說話嗎？","不是，只是盡量不示範語言，改用手勢、圖表、積木引導學生說。"],["什麼是 inner criteria？","學生自己對『正確』的內在判斷標準。"],["為什麼要讓學生自我修正？","自己找到答案比被告知更能記住。"]],
   discuss:[["What parts of correction could you hand over to students?","你能把哪些更正的責任交給學生？"],["What is the risk of too little modeling for beginners?","對初學者來說，太少示範有什麼風險？"]]},

 { id:"clt", vid:"3kRT-rsKxn4", dur:"19:40", icon:"💬",
   en:"Communicative Approach (Communicative Language Teaching, CLT)", zh:"溝通式教學法", tag:"真實溝通・流暢度",
   origin:"1970s 起，Hymes、Halliday、Widdowson 等的溝通能力觀念；現今最主流的方向之一。",
   gist:"語言是用來溝通的，所以課堂要有真實目的與社會情境。影片用角色扮演『一家人要決定住在哪裡』，學生以 make a case 的公式說服對方，最後各組報告決定；老師是顧問與促進者。",
   teacher:"促進者與顧問（facilitator／advisor）：巡視各組、提供協助。",
   student:"溝通者：討論、協商意義、說服別人，並分享自己的想法。",
   steps:["導入『說服／make a case』的句型與公式","分組角色扮演：各組是一家人，要決定搬去大城市、小城市或鄉下","小組內討論、協商意義，老師巡視","各組報告決定（如：這次去城市，下次去鄉下）","全班統計票數","作業：用公式寫一篇一頁作文，替自己的家鄉說話"],
   principles:["語言要在社會情境中使用，且有溝通目的","不只語法正確，也要符合場合、話題、對象（sociolinguistically appropriate）","小組合作促進互動與協商意義（negotiating meaning）","老師從指揮者變成顧問與促進者","形式錯誤被容忍，視為溝通能力發展的自然現象；流暢度與訊息優先","結尾叮嚀：用自己的信念、經驗和學生的需求來『過濾』所有方法"],
   techniques:["Role play 角色扮演","Small-group discussion 小組討論","Information / opinion exchange 意見交換","Report back 報告","Writing task 回家寫作"],
   pros:"最貼近真實使用，提升口語流暢度與參與度；容易和任務式教學結合。",
   cons:"大班管理較難；準確度可能被忽略，需要後續再回頭處理常見錯誤。",
   subs:[["①","先導入如何『表達立場、說服』的公式","Introduces a formula for making a case."],
         ["②","小組角色扮演：家庭要選大城市、小城市或鄉下","Small-group role play: where should the family live?"],
         ["③","各組報告決定，例如輪流住在不同子女家","Groups report back, some with creative compromises."],
         ["④","全班點票；作業是用公式寫一頁作文","Votes are counted; homework is a one-page composition."],
         ["結尾講解","情境與目的、符合場合的語言、小組協商意義、老師是促進者、錯誤被容忍；最後呼籲老師用自己的信念過濾各種方法","Analysis: context and purpose, appropriacy, negotiation of meaning, facilitator role, tolerance of errors; teachers should filter methods through their own beliefs."]],
   quiz:[["CLT 的 role play 帶來什麼好處？","提供社會情境與溝通目的，讓學生練習既正確又合宜的語言。"],["老師在 CLT 的角色是什麼？","促進者／顧問，巡視各組協助，而不是指揮者。"],["CLT 如何看待學生的形式錯誤？","可容忍，視為溝通發展的自然過程，必要時之後再回頭處理。"]],
   discuss:[["How could you set up a role play with a limited vocabulary?","字彙有限的學生怎麼做角色扮演？"],["When should accuracy come back into the lesson?","什麼時候要把準確度拉回課堂？"]]}
];

const COMPARE = [
 ["方法","老師角色","學生角色","重點","更正錯誤","一句話"],
 ["ALM 聽說","示範者","模仿者","句型、習慣","立刻糾正","多練就會自動化"],
 ["CLL 社群","諮商師","主動決定者","安全感、學生字彙","重述，不威脅","先讓人放心"],
 ["TPR 全身反應","指令發出者","動作回應者","理解先於說話","重複指令","動起來再開口"],
 ["Suggestopedia","暗示者／表演者","放鬆投入者","氛圍、音樂、想像","輕描淡寫","放鬆就學得好"],
 ["Silent Way","沉默引導者","自我發現者","自我修正","用手勢讓學生自改","老師少說，學生多練"],
 ["CLT 溝通式","促進者","溝通者","意義與流暢","容忍，之後再處理","為了溝通而學"]
];

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function injectCss(){
  if(document.getElementById("mt-css")) return;
  const st = document.createElement("style"); st.id = "mt-css";
  st.textContent = `
.mt-intro{margin:0 0 14px;color:var(--muted)}
.mt-nav{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}
.mt-nav a{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:1px solid var(--line,#e6dccd);border-radius:999px;background:var(--card,#fff);font-size:13px;font-weight:600;text-decoration:none;color:inherit}
.mt-card{padding:18px 20px;margin:0 0 20px}
.mt-head{display:flex;gap:12px;align-items:center;margin-bottom:6px}
.mt-ic{font-size:30px}
.mt-head h3{margin:0;font-size:19px;line-height:1.3}
.mt-en{display:block;font-size:13px;color:var(--muted);font-weight:500;margin-top:2px}
.mt-tag{display:inline-block;margin:6px 0 10px;padding:2px 10px;border-radius:999px;background:var(--cream,#f6efe3);font-size:12px;font-weight:600}
.mt-body{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:18px;align-items:start}
@media(max-width:820px){.mt-body{grid-template-columns:1fr}}
.mt-player{position:relative;width:100%;aspect-ratio:16/9;border:0;border-radius:12px;overflow:hidden;cursor:pointer;background:#000;padding:0;display:block}
.mt-player img{width:100%;height:100%;object-fit:cover;display:block;opacity:.92}
.mt-player .pb{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;background:rgba(0,0,0,.65)}
.mt-player .pb::after{content:"";position:absolute;left:26px;top:19px;border-left:20px solid #fff;border-top:13px solid transparent;border-bottom:13px solid transparent}
.mt-player .dur{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.75);color:#fff;font-size:12px;padding:2px 7px;border-radius:6px}
.mt-player iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.mt-cc{margin:8px 0 0;font-size:12px;color:var(--muted)}
.mt-cc a{color:inherit}
.mt-gist{margin:0 0 10px;line-height:1.7}
.mt-meta{font-size:13px;color:var(--muted);margin:0 0 10px}
.mt-rows{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:14px;margin:0 0 10px}
.mt-rows b{white-space:nowrap}
.mt-card h4{margin:14px 0 6px;font-size:15px}
.mt-card ul,.mt-card ol{margin:0;padding-left:20px;line-height:1.65;font-size:14px}
.mt-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:820px){.mt-two{grid-template-columns:1fr}}
.mt-subs{border-top:1px dashed var(--line,#e6dccd);margin-top:12px}
.mt-sub{display:grid;grid-template-columns:78px 1fr;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line,#e6dccd);font-size:14px;line-height:1.55}
.mt-sub .t{font-weight:700;color:var(--brick,#c0583f);font-size:12.5px}
.mt-sub .en{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}
.mt-card details{margin:10px 0 0;border:1px solid var(--line,#e6dccd);border-radius:10px;padding:8px 12px}
.mt-card summary{cursor:pointer;font-weight:700;font-size:14px}
.mt-qa{padding:6px 0;font-size:14px}
.mt-qa .a{display:block;margin-top:2px;color:var(--muted)}
.mt-cmp{width:100%;border-collapse:collapse;font-size:13.5px;min-width:620px}
.mt-cmp th,.mt-cmp td{border:1px solid var(--line,#e6dccd);padding:7px 9px;text-align:left;vertical-align:top}
.mt-cmp th{background:var(--cream,#f6efe3)}
.mt-wrap{overflow-x:auto}
`;
  document.head.appendChild(st);
}

function card(m, i){
  const yt = "https://www.youtube.com/watch?v=" + m.vid;
  return `<section class="card mt-card" id="mt-${m.id}">
    <div class="mt-head"><span class="mt-ic">${m.icon}</span>
      <h3>${i+1}. ${esc(m.zh)}<span class="mt-en">${esc(m.en)}</span></h3></div>
    <span class="mt-tag">${esc(m.tag)}</span>
    <div class="mt-body">
      <div>
        <button class="mt-player" type="button" aria-label="播放：${esc(m.en)}" onclick="mtPlay(this,'${m.vid}')">
          <img src="https://i.ytimg.com/vi/${m.vid}/hqdefault.jpg" alt="${esc(m.en)}" loading="lazy" width="480" height="360">
          <span class="pb"></span><span class="dur">${m.dur}</span></button>
        <p class="mt-cc">📺 播放器預設開啟英文字幕（YouTube 自動產生）。要中文：設定 ⚙ → 字幕 → 自動翻譯 → 中文。　<a href="${yt}" target="_blank" rel="noopener">YouTube ↗</a></p>
      </div>
      <div>
        <p class="mt-gist">${esc(m.gist)}</p>
        <p class="mt-meta">🕰 ${esc(m.origin)}</p>
        <div class="mt-rows"><b>👩‍🏫 老師</b><span>${esc(m.teacher)}</span><b>🧑‍🎓 學生</b><span>${esc(m.student)}</span></div>
      </div>
    </div>
    <h4>📋 影片中的教學步驟 Lesson steps</h4>
    <ol>${m.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>
    <div class="mt-two">
      <div><h4>🧠 核心原則 Principles</h4><ul>${m.principles.map(s=>`<li>${esc(s)}</li>`).join("")}</ul></div>
      <div><h4>🛠 常見技巧 Techniques</h4><ul>${m.techniques.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>
        <h4>⚖️ 優點 · 限制</h4><ul><li><b>優點：</b>${esc(m.pros)}</li><li><b>限制：</b>${esc(m.cons)}</li></ul></div>
    </div>
    <details open><summary>📝 字幕重點（依影片順序，中英對照改寫）</summary>
      <div class="mt-subs">${m.subs.map(s=>`<div class="mt-sub"><span class="t">${esc(s[0])}</span><span>${esc(s[1])}<span class="en">${esc(s[2])}</span></span></div>`).join("")}</div>
      <p class="mt-cc">這是依字幕內容整理的重點改寫（依影片順序），不是逐字稿。完整字幕請在播放器開啟 CC。</p></details>
    <details><summary>✅ 複習小測 Quick review（點開看答案）</summary>
      ${m.quiz.map(q=>`<div class="mt-qa">Q：${esc(q[0])}<span class="a">A：${esc(q[1])}</span></div>`).join("")}</details>
    <details><summary>💬 反思問題 Reflect</summary>
      ${m.discuss.map(q=>`<div class="mt-qa">${esc(q[0])}<span class="a">${esc(q[1])}</span></div>`).join("")}</details>
  </section>`;
}

window.mtPlay = function(el, id){
  el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&cc_load_policy=1&cc_lang_pref=en&hl=zh-TW" title="Language Teaching Methods" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;fullscreen" allowfullscreen></iframe>`;
  el.style.cursor = "default"; el.onclick = null;
};

window.tcMethodsBody = function(){
  injectCss();
  return `<p class="mt-intro">影片來自 American English（美國國務院）× Diane Larsen-Freeman「Language Teaching Methods」六集系列（1990），共約 2 小時，示範六種經典英語教學法，且都用「房子」當共同主題，方便比較。　<a href="${PLAYLIST}" target="_blank" rel="noopener">整個播放清單 ↗</a></p>
    <div class="mt-nav">${METHODS.map((m,i)=>`<a href="#mt-${m.id}" onclick="event.preventDefault();document.getElementById('mt-${m.id}').scrollIntoView({behavior:'smooth',block:'start'})">${m.icon} ${i+1}. ${esc(m.zh)}</a>`).join("")}<a href="#mt-compare" onclick="event.preventDefault();document.getElementById('mt-compare').scrollIntoView({behavior:'smooth',block:'start'})">📊 六法比較</a></div>
    ${METHODS.map(card).join("")}
    <section class="card mt-card" id="mt-compare"><h3 style="margin:0 0 10px">📊 六種方法一次比較 Side by side</h3>
      <div class="mt-wrap"><table class="mt-cmp"><thead><tr>${COMPARE[0].map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${COMPARE.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="mt-cc">系列結尾的提醒（Larsen-Freeman）：這些只是選項，請用你自己的信念、經驗與學生的需求去「過濾」，連你不喜歡的技巧也能幫你釐清自己為何那樣教。</p></section>`;
};
window.METHODS_DATA = METHODS;
})();
