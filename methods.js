/* 英語教學法專區（老師後台「🎓 教學法」分頁）
   影片：前 6 支為 American English（美國國務院）× Diane Larsen-Freeman「Language Teaching Methods」系列（1990）；
   之後為每週新增（如 University of Oregon「Shaping the Way We Teach English」），可選填 tw（台灣教學現場應用）、cc（字幕說明）。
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
   subs:[["0–1 分", "Larsen-Freeman（SIT 師資訓練）說明系列用意：像在師訓課程裡讓學員『親身體驗』各種方法，這個系列提供間接的體驗；示範學生是志願者、老師都是有經驗的師資。", "Intro: the series lets teachers vicariously experience methods; the students are volunteers and the instructors experienced."], ["1–3 分", "六種方法：聽說、社群語言學習、理解式、暗示、沉默、溝通式；課程都以「房子」為共同主題，內容是濃縮版但保留所有步驟；先介紹方法 → 看示範 → 講解技巧與原則。叮嚀：保持開放，別因為班級人數就先否定，要問『我能怎麼改編？』", "Six methods, one theme (a house), condensed lessons; intro → demo → analysis. Stay open and ask how to adapt, not whether it fits."], ["3–5 分", "Michael Jerald 開場問候，說明今天的主題是吸塵器推銷員與家庭主婦，先請學生只看只聽；他一人分飾兩角演出：按門鈴、Would you like to have the cleanest house in town? Yes, of course I would…", "Teacher greets, announces the salesman/housewife topic and plays both roles while students only watch."], ["5–6 分", "再完整演一遍，明確要求學生這次不要說話，只專心聽（No, I don't. → What? Why not? → Because my husband does the cleaning in our house）。", "He performs it again; students must listen without speaking."], ["6–10 分", "開始逐句跟讀：Good morning → the cleanest house in town → Would you like to have the cleanest house in town? 分全班、半班、小組、個別輪流，並提醒 Yes, of course I would 要『說出感情』。", "Line-by-line repetition in whole class, halves, groups and individuals, with feeling."], ["10–13 分", "Then Madam you need the amazing Hoover vacuum cleaner 同樣練；老師說明對話不會寫在黑板上，先靠聲音記憶，課後才給文字。What? Why not? 搭配手勢、肩膀、表情；because my husband does the cleaning in our house 卡住時，用『倒推式』從句尾加起。", "Next lines drilled; no writing on the board; gestures added; a hard line is built backward from the end."], ["13–14 分", "角色互換：老師當推銷員、全班當主婦；再換成全班當推銷員、老師當主婦。", "Role swap: teacher vs whole class, then reversed."], ["14–17 分", "請志願者兩人一組上台演完整對話，過程中老師鼓勵並提醒說錯的地方；後面還有第二組志願者。", "Pairs of volunteers perform the dialogue."], ["17–19 分", "文法操練（grammar practice）：替換句型中的單字——the cleanest → the prettiest house、the greenest lawn、the biggest car；先全班，再個別。", "Single-slot substitution: cleanest → prettiest / greenest / biggest."], ["19–20 分", "問答操練：老師問 Would you like to have…? 學生答 Yes, of course I would；再換學生當發問者。", "Question-and-answer drill, then roles reversed."], ["20–21 分", "到這時才首次給學生看書面對話；老師先念、學生跟著念。", "Only now do students see the written dialogue; teacher reads, students repeat."], ["21–22 分", "回家作業：把對話背熟，明天不看紙要說得完全正確；另外要把吸塵器『賣給別人』。", "Homework: memorize it perfectly and try selling the vacuum cleaner to someone."], ["22–23 分", "Larsen-Freeman 講解：老師是語言榜樣；語言學習＝習慣養成；倒推式練習；防止犯錯；替換與問答操練讓句型 overlearning→自動化；good 是正向增強；口語先於書寫。", "Analysis: model, habit formation, backward build-up, error prevention, drills, reinforcement, speech first."]],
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
   subs:[["0–1 分", "Larsen-Freeman 介紹 Charles Curran 的社群語言學習（來自 counseling-learning 的成人教育取向）：老師要成為『善於理解學生的人』，看見並接受學生內化新語言時的掙扎。示範教師 Bonnie Minnell。", "Intro to Curran's CLL: the teacher as skillful understander of learners as whole persons."], ["0–2 分", "老師說明接下來兩天的主題是『我們的家』，先請學生回想自己國家的家，閉上眼睛看見房子周圍、溫度、氣味，再走進每個房間。", "Teacher announces a two-day theme (our homes) and guides a visualization."], ["2–4 分", "想像房間裡的物件與人帶來的感覺；接著兩人（或三人）一組，向旁邊的人描述自己的家，讓對方腦中出現相同畫面。學生分享：和朋友合住、三間臥室、非洲大家庭等。", "Pairs describe their homes to each other."], ["4–5 分", "老師請大家回到教室，在紙上列出描述家時需要的特別字（房間名稱、感覺、外觀），越多越好。", "Students list the special words they need."], ["5–7 分", "全班把字喊出來由老師寫在黑板：clean、fence、peaceful、warm、comfortable、cozy、location/located、quiet、large、huge、big…；有人說 Pacific，老師確認是 peaceful。", "Words collected on the board, with gentle confirmation of meaning."], ["7–9 分", "學生先默讀所有字，有不懂的再問：fence（圍籬，樹叢做的叫 hedge）、cozy（溫暖、通常小、很放鬆）。", "Meaning clarified: fence vs hedge, cozy."], ["9–11 分", "老師說明發音練習方式與一般不同：學生是說的人，老師是重複的人；先全班（choral）逐字念，老師站在學生後面，學生只聽老師的聲音。", "Choral pronunciation; teacher repeats after students and stands behind them."], ["11–12 分", "個別練習：學生舉手挑一個字說，老師像電腦一樣用正常方式重複，要重複幾次由學生決定、隨時能叫停——這就是『人形電腦』（human computer）。", "Human computer: students control repetition."], ["12–14 分", "每人寫一句關於家的句子；老師照學生的句子重述，學生可再說一遍。示範句：My apartment has two huge bedrooms, a living room, and a cozy kitchen. / We share a small yard with neighbors.", "Students write one sentence; teacher repeats them, modeling a corrected form."], ["14–15 分", "預告：收走詞彙與句子，明天課堂就用它們當教材（沒輪到的也會用到）。", "Words and sentences will become tomorrow's lesson material."], ["15–19 分", "回饋時間：學生說放鬆、知道課程目的所以安心、很實用、字彙從同學身上學到、沒有壓力；也有學生問『文法在哪裡』，老師回應這是安全感的一部分，並說明學生邊與室友說話、邊聽邊學也在練文法。", "Feedback: relaxed, practical, vocabulary from peers; one student asks where grammar is."], ["19–20 分", "Larsen-Freeman 講解：事先告知流程提供安全感；時間限制；學生決定要學的語言；老師站後面降低威脅；人形電腦訓練聆聽辨別；不直接指錯的更正；回饋時間讓學生被當成完整的人。", "Analysis: security, time limits, learner-chosen language, teacher behind, human computer, non-threatening correction, feedback."]],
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
   subs:[["0–1 分", "承接前面：感受很重要。介紹 James Asher 的 TPR，屬於更廣的『理解式教學法』Comprehension Approach——重視學生理解目標語、強調聽力。", "TPR as an example of the comprehension approach, which prizes listening comprehension."], ["1–2 分", "Asher 的觀察：大人對小孩說的語言有很多命令句，孩子先聽懂、用身體回應。示範教師 Kathleen Graves 宣布今天主題：打掃房子。", "Asher observed that child-directed speech contains many commands; Kathleen Graves presents cleaning the house."], ["2–3 分", "志願者 Hassan 上台；老師說指令請他指出 vacuum cleaner、sponge、brush、broom、dust cloth，順序反覆打亂。", "Volunteer points to cleaning tools on command."], ["3–4 分", "介紹動作：用海綿擦檯面；老師邊做邊說 I'm sweeping the floor / vacuuming the rug / scrubbing the sink / wiping the counter。", "Teacher demonstrates the actions while describing them."], ["4–5 分", "志願者 Gideon 上台一起做：sweep the kitchen floor → wipe off the counter → scrub the sink → vacuum the rug（不用實物，假裝動作）。", "A student joins in, miming a sequence of chores."], ["5–6 分", "更多學生一起做；指令順序打亂、兩步驟連接：sweep the floor then vacuum the rug / dust the bookshelf then wipe the counter。", "Commands reordered and chained."], ["6–7 分", "學生坐下，改由學生指揮同學：『Enda, tell Gideon to scrub the sink』。", "Students begin giving commands to classmates."], ["7–9 分", "加入副詞 quickly / carefully：scrub the sink quickly、wipe the counter carefully；再變成『scrub the sink quickly and then vacuum the floor carefully』。有人做錯時，用新指令讓學生自己修正。", "Adverbs added; commands combined; errors fixed by new commands."], ["9–10 分", "同時進行的動作：Sonia wipe the counter carefully… while Yudi sweeps…；學生下指令讓同學停下：stop wiping / stop vacuuming / stop dusting。", "Simultaneous actions and stop + V-ing."], ["10–11 分", "簡單問答帶入說話：Who likes to clean the house? 學生舉手；Point to someone who doesn't like to clean the house。", "Simple questions answered by hands and pointing."], ["11–13 分", "複習今天字彙：scrub the sink with a brush、wipe the counter with a sponge；學生問 dust cloth 與 duster 的差別，老師說明 duster（羽毛撢子）很難買到，通常用 dust cloth。", "Vocabulary review and a question about dust cloth vs duster."], ["13 分", "作業：發字彙講義，下一堂換學生彼此下指令。", "Vocabulary handout; next lesson students give commands."], ["13–14:41", "Larsen-Freeman 講解：命令句可以用動作傳達意義；身體回應增強記憶；指令逐步增加複雜度但不要太快；成就感與低焦慮；非威脅更正；改變順序與新組合；學生之後才開始說話，一開始先下指令；容忍錯誤、細節文法晚點再談。", "Analysis: imperatives, physical response, gradual complexity, success, gentle correction, novelty, delayed speaking."]],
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
   subs:[["0–2 分", "Larsen-Freeman 介紹第二卷（兩卷系列的第二集）：Suggestopedia、Silent Way、Communicative 三種方法；再次提醒保持開放，例如別因為這是多國學生的 ESL 班就否定同質 EFL 班的適用性。", "Second tape: three methods; stay open, ask what you can adapt."], ["2–3 分", "介紹 Suggestopedia：目標是幫助學生相信自己能成功、克服學習障礙；留意課中的直接與間接暗示。示範教師 Lisa Sparrow 開場：今天要讀一篇文章，請大家放鬆。", "Goal: help students believe they can succeed; direct and indirect suggestions."], ["3–4 分", "請學生深呼吸、感謝這個美好的早晨，配著音樂想像在公寓過週六早晨；老師演出 Sarah 的角色開始說故事。", "Breathing, music and imagination set the mood."], ["4–7 分", "第一次 concert 朗讀：老師配音樂朗讀並用動作演出 Sarah 搬進新公寓的早晨——伸懶腰、燒水沖咖啡、整理書、掛衣服、洗碗；最後看著日曆：明天室友就來，但今天她擁有自己的家。", "First concert reading: teacher acts out Sarah's morning in her new apartment."], ["7–9 分", "換另一種音樂，用正常語速再讀一次；請學生放鬆、回想畫面，並暗示『英文會變得很容易』。", "Second reading with different music at normal speed."], ["9–11 分", "發講義；全班站起來邊念邊做動作演出（stretched lazily、placed her feet…），動作幫助記動詞。", "Handout; class stands, reads and acts it out."], ["11–12 分", "老師說『很簡單吧，piece of cake』，接著練習發音：過去式動詞以顏色標記。", "'Piece of cake'; coded verbs for pronunciation."], ["12–14 分", "發粉紅卡（d）與藍卡（t）：老師念過去式動詞（stretched、placed、glanced…），學生用聽的判斷尾音是 /d/ 或 /t/ 並舉卡；老師提醒『放鬆又保持專注』。", "Pink/blue cards for -ed endings /d/ vs /t/."], ["14–15 分", "先說明前面的 -ed 動詞比較簡單，接著玩不規則動詞：老師說出動詞原形並把球丟給學生，學生說出過去式（如 wake → woke、put → put、take），動詞寫在板上讓學生安心。", "Ball game: teacher says the base verb, student throws back the past form."], ["15–17 分", "兩人一組看綠色講義：一人念、另一人演，練發音與字彙。", "Pairs: one reads, one acts."], ["17–18 分", "志願者上台演 Sarah，全班一起念。", "A volunteer plays Sarah while the class reads."], ["18–20 分", "聽寫：用故事中熟悉的字、但是全新的句子（例如 Sarah looked over the dishes her mother had sent her）。", "Dictation of new sentences using familiar words."], ["20–21 分", "作業：1) 對照正確拼字檢查聽寫，帶問題來上課；2) 睡前輕鬆讀一遍講義，回想發音與語調。", "Homework: check spelling; reread lightly before bed."], ["21–23 分", "Larsen-Freeman 講解：氛圍（音樂、海報、植物）、安心的語氣、想像力；concert phase 的兩個層面理論；半被動狀態有助克服心理障礙；用戲劇、遊戲、聽寫多樣活化教材；遊戲暗示學習也可以好玩。", "Analysis: atmosphere, tone, imagination, concert phase, two planes, pseudo-passive state, playful activation."]],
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
   subs:[["0–1 分", "介紹 Gattegno（影片字幕誤寫成 Katana）：他相信語言學習可以比一般更快，但常見問題是『教』妨礙了『學』。Silent Way 核心：教學要服從學習；老師根據學生已經會的來設計課程。", "Gattegno: teaching must be subordinated to learning."], ["1–2 分", "以學生熟悉的 Fidel 發音表開場，練習 a 與 the 的發音差異（The 要更開口、聲音更大）。", "Warm-up with the sound chart, contrasting a / the."], ["2–3 分", "學生圍著桌子；老師說今天要描述房子，用積木（Cuisenaire rods）搭平面圖，學生說出 floor plan 這個詞。", "Rods on the table become a floor plan."], ["3–5 分", "學生說出需要的字並擺放積木：door → front door → front hall / back hall；kitchen、dining room、living room、bedroom（練 bedroom 發音）。", "Students name rooms and place rods."], ["5–6 分", "牆面：the front wall of the living room、the side wall、the back wall of the kitchen；老師要求用完整詞組。", "Walls described with full phrases."], ["6–8 分", "擺家具：sofa 靠牆（close to / near / next to the front wall）；學生輪流擺放，老師用手勢與提問讓他們自己找出更精確的說法。", "Placing a sofa with prepositions of place."], ["8–10 分", "coffee table in front of the sofa；椅子 around the table；near one end of the sofa、next to the side wall。", "More furniture; students refine their sentences."], ["10–11 分", "dining room table、the chairs around the table；老師用提問讓學生補足名詞組。", "Dining furniture practiced."], ["11–12 分", "請每人寫一個『學到新東西』的句子；Hassan 寫了 The dining room table，老師指出這不是完整句子，引導他補完。", "Each student writes a sentence; incomplete ones are shaped by the teacher."], ["12–14 分", "學生念句子並討論用法：in front of 不一定是門口方向；The coffee table is located between the sofa and the armchair；recorder 放在 end table（side table 的另一種說法）。", "Sentences discussed: in front of, located, end table."], ["14 分", "老師問『你們學到什麼？』學生說：介系詞的用法、把家具放對位置（right place）。", "Teacher asks what students learned: prepositions, right place."], ["14–17 分", "Larsen-Freeman 講解：從已知（Fidel 表）出發；尊重學生智力、只給必要協助；內在標準；老師與學生一起『工作』，學生處理語言；錯誤是重要資訊；用手勢、圖表、同學讓學生自我修正；沉默＝學生才是練習的人；用寫的句子與口頭回饋了解學到什麼。", "Analysis: known → unknown, inner criteria, errors, self-correction, silence, peer learning, feedback."]],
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
   subs:[["0–1 分", "Larsen-Freeman：前面許多方法的終極目標都是讓學生用目標語溝通；溝通式教學承認結構與字彙重要，但把真實溝通放在課程核心。", "Communication as the primary goal of the communicative approach."], ["1–2 分", "老師說明今天要練『說服別人』的技巧，對學術與日常生活都有用；主題：最適合居住的地方（the best place to live）。", "Skill: persuasion; topic: the best place to live."], ["2–4 分", "老師用自己的家庭做情境：父母 Bill and Sarah 住在南佛羅里達，三個子女分散各地（老師在麻州西部、哥哥 Alex 在費城、妹妹 Lynn 在威斯康辛州的 Madison）；父母想回到孩子身邊住一陣子，要決定去哪裡。", "A family scenario: parents choose which child's place to move to."], ["4–5 分", "角色扮演前先談說服的結構：問學生家鄉是大城市、小城市或鄉村，喜歡哪裡。", "Warm-up: where do students live and what do they like?"], ["5–7 分", "老師示範 making a case：先說明立場，再列理由（例：大城市有更好的工作、更多樣的人），用 besides that / in addition / moreover / furthermore 轉折，最後總結。", "Modeling the structure of making a case."], ["7–8 分", "學生試著為南佛羅里達 make a case；老師說這種結構可用在寫作或商務會議上表達立場。", "Students practice making a case for South Florida."], ["8–10 分", "角色扮演說明：四人一組，三人是子女（費城、Madison、麻州鄉下），一人是父母；先看卡片準備兩分鐘，然後開 family council，子女說服父母，父母決定。", "Role-play rules: three children make a case, one parent decides."], ["10–12 分", "學生移動分組；老師巡視、回答問題，不打斷；組內討論空氣、距離城市遠近、有沒有海或圖書館等理由。", "Group work while the teacher circulates."], ["12–16 分", "各組『父母』報告決定與理由：有人選費城（圖書館、靠海）、有人選鄉下（靠近波士頓、安靜）、有人想出折衷（每年輪流去不同子女家）、有人選擇和長子同住。", "Parents report decisions and creative compromises."], ["16–17 分", "全班點票：鄉下 4、大城市 3、小城市 1。老師預告作業：用公式寫一頁作文，替自己的家鄉說話。", "Votes counted; homework: a one-page composition."], ["17–19 分", "Larsen-Freeman 講解：角色扮演提供社會情境與溝通目的、練習既正確又合宜的語言；小組協商意義；老師是顧問／促進者；報告時學生表達意見；形式錯誤被容忍，之後再回頭處理。", "Analysis: context, purpose, appropriacy, negotiation of meaning, facilitator, tolerance of errors."], ["19–20 分", "結語：請老師想想有哪些技巧對自己有用，也想想為什麼拒絕某些做法，用自己的信念、經驗與學生需求『過濾』各種方法。", "Closing: filter all methods through your own beliefs, experience and learners' needs."]],
   quiz:[["CLT 的 role play 帶來什麼好處？","提供社會情境與溝通目的，讓學生練習既正確又合宜的語言。"],["老師在 CLT 的角色是什麼？","促進者／顧問，巡視各組協助，而不是指揮者。"],["CLT 如何看待學生的形式錯誤？","可容忍，視為溝通發展的自然過程，必要時之後再回頭處理。"]],
   discuss:[["How could you set up a role play with a limited vocabulary?","字彙有限的學生怎麼做角色扮演？"],["When should accuracy come back into the lesson?","什麼時候要把準確度拉回課堂？"]]},

 { id:"yl", vid:"agx2mWqIzzU", dur:"14:35", icon:"🧒",
   en:"Teaching Young Learners (Younger Learners)", zh:"兒童英語教學", tag:"玩中學・例行公事・動起來",
   origin:"University of Oregon × 美國國務院師訓系列「Shaping the Way We Teach English」第 12 單元；對象：4–10 歲（幼兒園到小五）。影片中的 TPR 源自 James Asher。",
   cc:"📺 本片是人工英文字幕（CC），播放器預設開啟。",
   gist:"小孩主動、愛玩、靠『做』來學，但專注時間短，需要大量重複和清楚指令。影片看三個真實教室：用身體部位的歌學單字、用 chant＋TPR 教三個動詞、幼兒園的學習分站；結論是溫暖的教室、固定的例行公事、多樣但重複的活動，加上能動、能合作、好玩。",
   teacher:"安排者與示範者：營造溫暖安全的教室，建立清楚的例行公事與轉換訊號，先做給孩子看、再下指令，並在分站時間一對一陪伴個別孩子。",
   student:"動手做的參與者：唱、跳、做動作、玩，在玩的過程中自己摸索語言規則；也能自己選活動並收拾自己的區域。",
   steps:["用一首固定的歌開場，讓孩子安靜、聚焦（也是班級經營技巧）","歌曲活動前先複習歌裡的單字、教會旋律","老師摸身體部位、說出單字，孩子跟著說；接著全班邊唱邊做動作，再加快速度","唱完轉到個人紙筆：在字謎中圈出身體部位的字，再替圖片著色","教新動詞：老師先做動作並說 walk／drink／eat，請孩子先『只聽不說』","全班站起來『聽了就做』，用 chant 配上 down and up、向左、向右、轉圈，越來越快","加入真實道具：拿起水杯做 drink、發橘子做 eat","幼兒園：孩子自選學習分站活動，老師逐一陪個別孩子","用收拾歌＋倒數 5、4、3、2、1 讓全班回到地毯坐好","以手勢配合的歌曲收尾，老師把手勢做小，給孩子當示範"],
   principles:["孩子主動又有創造力，從做中學（learn through doing）","孩子愛社交、愛玩，玩的時候會自己歸納出語言規則","專注時間短 → 活動要短、要換，但同一批語言要重複很多次","教室要溫暖、友善、讓人安心","例行公事、規則、指令和活動之間的轉換都要清楚又簡單","整體地使用語言（holistic），不是拆成孤立的文法點","要有機會走動、合作、玩得開心；孩子在主動、有興趣、投入時學得最好"],
   techniques:["Songs & chants 歌曲與韻文","Total Physical Response（TPR）聽指令做動作","Realia 真實道具（水杯、橘子）","Activity / learning stations 學習分站","Routines & transition signals 例行公事與轉換訊號（收拾歌、倒數）","Gestures with songs 歌曲配手勢","Word search + coloring 字謎圈字＋著色"],
   pros:"孩子投入度高、記憶深；同一批單字在歌、動作、紙筆之間反覆出現，重複多卻不無聊；例行公事讓班級經營輕鬆很多。",
   cons:"需要事前準備（道具、學習單、分站教材）；活動熱絡時秩序較難收；分站需要空間與足夠教具；若只停在唱唱跳跳，讀寫與輸出可能不足，要刻意銜接。",
   tw:["國小英語節數少：把開場歌、點名、收拾倒數都固定用英文，每節重複，就是最省時的課室英語（classroom English）。","教動詞或指令時先 TPR：用教室現成的東西（水壺、鉛筆盒、課本）當道具，先聽做、再跟說，最後才看字卡。","先動再寫：唱完、做完動作再發學習單（圈字、配圖、著色），別一開始就要求抄寫。","大班或教室小也能做分站：分 3–4 站輪流（聽繪本、字卡配對、和老師對話、塗色寫字），每站時間短、用鈴聲或歌當換站訊號。","一堂課切成幾個短活動：每段換一種參與方式（全班、兩人、個人），但用同一組單字貫穿。"],
   subs:[["0–1 分", "開場是孩子唱『English is important』的歌。旁白定義：兒童學習者約 4–10 歲（幼兒園到五年級），主動、有創意、從做中學、愛社交愛玩，能在玩語言時自己歸納規則；但專注時間短，需要重複與清楚指令。開場歌本身就是讓孩子聚焦的班級經營技巧。", "Young learners (4–10) are active, creative, social and learn by doing, but have short attention spans; an opening song helps them focus."], ["1–2 分", "給兒童的教室重點清單：溫暖友善安心的環境；簡單清楚的例行公事、規則、指令與轉換；多樣的活動和參與方式並大量重複；整體使用語言；能走動、合作、玩得開心。", "Checklist: a warm classroom, clear routines and transitions, varied activities with repetition, holistic language, movement, cooperation and fun."], ["1–2 分", "第一段教室影片：請觀察活動目的、老師步驟、所花時間與學生反應；老師之前已複習歌裡的單字並教過旋律。", "Segment 1 viewing focus: purpose, steps, time and student response; vocabulary and tune were pre-taught."], ["2–3 分", "老師摸身體部位說 head、shoulders、knees、toes，孩子跟說（一開始很小聲，老師要求再說一次就大聲了）；接著全班邊唱邊摸，最後加快速度。", "Teacher touches and names body parts, children repeat, then everyone sings with actions, faster and faster."], ["3–4 分", "轉成紙筆活動：學習單上有身體部位的圖，請孩子在字謎中把單字圈出來，完成後替圖片著色。", "Worksheet: circle the body-part words in a word search, then color the pictures."], ["4–5 分", "旁白分析：活動目的在於透過重複和身體動作教單字；時間很短但練習量很大，全班一起做又好玩；之後再讓孩子個別讀寫同一批字。", "Analysis: short activity, lots of practice through repetition and movement, followed by individual reading and writing."], ["5–6 分", "第二段：老師用 chant 教三個新動詞。先自己做 walk、drink、eat 的動作，並特別叮嚀孩子先別跟著說，只要聽。", "Segment 2: a chant for three new verbs; the teacher models walk, drink, eat and asks students to just listen."], ["6–7 分", "孩子起立『聽了就做』：down and up、walk walk walk、向左走、向右走、轉圈，老師帶、孩子跟著唸和做，越來越快；做錯時老師笑著提醒。", "Students stand and act out the chant: down and up, walk left, walk right, turn around, getting faster."], ["7–8 分", "加入真實道具：每人拿起水杯，chant 換成 drink drink drink；再發給每人一顆橘子，換成 eat eat eat；最後請孩子回座。", "Real objects: a glass of water for drink, an orange for eat; then back to seats."], ["8–9 分", "旁白分析：指令是簡單清楚又有變化的命令句；老師先和孩子一起做，再只用說的；指令與動作重複很多次。這是全身反應法（TPR）的技巧，對兒童很有效。接著介紹幼兒園教室：用學習分站做個別化、迎合孩子興趣。", "Analysis: simple, clear, varied commands, modeled first and repeated often — a TPR technique; next, kindergarten activity stations."], ["9–10 分", "觀察重點：不同的活動、教室擺設與地毯、桌椅高度、牆上的東西，以及老師在做什麼。畫面中孩子分散在各站自己玩、一起唱。", "Look for activities, room arrangement, rugs, child-height furniture, wall displays and what the teacher does."], ["10–11 分", "收拾時間：老師唱著 clean up 宣布收拾，只有值日的孩子可以站著；倒數五、四、三……請大家盤腿坐在地毯上，並點名謝謝做好的孩子。", "Clean-up routine: a clean-up song, a countdown and sitting on the carpet; the teacher thanks children by name."], ["11–12 分", "旁白分析：六個分站各有放在架上和籃子裡的教具，孩子自己選；地毯劃出區域、桌子併在一起、所有東西都在孩子的高度；老師利用這段時間一對一陪孩子；孩子自己主導活動並收拾。孩子在主動、有興趣、投入時學得最好。", "Analysis: six stations with child-chosen resources, child-height layout, individual teacher time, self-directed children who clean up."], ["12–14 分", "總結重複開頭的重點清單；最後一首歌示範另一個技巧：唱歌配手勢，而且老師刻意把手勢做小，給孩子當榜樣。片尾提醒可參考配套手冊延伸閱讀。", "Summary of key points; final song with gestures, kept small as a model; see the manual for further reading."]],
   quiz:[["影片說兒童學習者有哪兩個需要老師特別配合的特性？","專注時間短，以及需要大量重複和清楚的指令。"],["教 walk／drink／eat 時，老師為什麼先叫孩子『不要跟著說』？","先讓孩子專心聽、看動作理解意思，再用聽指令做動作（TPR）練習，理解先於開口。"],["幼兒園的學習分站有哪些設計重點？","多個分站各有教具讓孩子自選、地毯劃分區域、桌椅與牆面都在孩子高度、老師一對一陪伴、孩子自己收拾。"]],
   discuss:[["Which routine (song, signal or countdown) could you start using in English next week?","下週你可以開始用哪一個英文例行公事（開場歌、轉換訊號、倒數）？"],["How would you connect a song or TPR activity to reading and writing in your class?","在你的班上，要怎麼把歌曲或 TPR 活動接到讀寫練習？"]]},

 { id:"large", vid:"RqvBjvbsUxs", dur:"10:17", icon:"🏫",
   en:"Teaching Large Classes (Managing Large Classes)", zh:"大班英語教學", tag:"例行公事・分組・先預防",
   origin:"University of Oregon × 美國國務院師訓系列「Shaping the Way We Teach English」第 6 單元。這是課堂經營的觀點與做法，不是單一教學法；影片說的大班約 50–75 人。",
   cc:"📺 本片是人工英文字幕（CC），播放器預設開啟。",
   gist:"班級大小老師通常無法決定，但可以決定怎麼安排。影片從三個角度談大班：教學規劃（認識學生、輪流關注）、課堂運作系統（分組、例行公事、清楚指令），以及學生行為（先立規則、公平一致）。目標是讓擁擠的班級也有「小鎮」般的歸屬感。",
   teacher:"規劃者與系統建立者：開學就訓練流程、指令簡短清楚、輪流關注不同學生，用公平一致的方式處理行為問題。",
   student:"分擔責任的成員：設定自己的目標、協助班務、在小組裡互相教、自己檢查也互相檢查，還可以參與訂班規。",
   steps:["開學先做診斷測驗，了解每個學生的強項與需要","用名牌等方式記住學生，讓學生覺得老師認識自己","排出輪流表：每天特別關注一組，兩三天內輪完全班","把班級分成固定小組並取組名（影片中有 Birds、Stars），點名回答、換教室都以組為單位","開學起反覆練習流程：換活動、進出小組、收發作業、點名","每節課一開始把今天的流程寫在黑板上，影片中全班一起念出來","小組任務：每組有一位先讀過資料的「小專家」，先湊在一起討論，再由老師抽顏色與號碼回答","用固定口令收回注意力（One, two, three, eyes on me）","替提早完成的學生準備可以自己做的延伸活動","規則張貼在牆上，用獎勵與同儕力量鼓勵好行為；個別問題盡量下課後再談"],
   principles:["先預防，不要等出事才反應（proactive rather than reactive）","一致性最關鍵：規則對每個學生都一樣，教好幾個大班時也用同一套流程","學生是「還在進步中的人」，不貼聰明、笨、不聽話的標籤","尊重學生、不羞辱學生；老師有權威，但要慎用","在清楚的框架裡給學生選擇和責任，培養自主","大班裡切出小單位，學生才有機會開口，也才被看見","持續出現的行為問題，要先找原因"],
   techniques:["Named teams 固定小組與組名","Heads together + random number 小組討論後抽號碼回答","Group expert 小組專家（先讀過資料的人教組員）","Attention signal 收回注意力的口令","Agenda on the board 黑板寫流程","Self-check & peer-check 自己檢查與互相檢查","Rotating attention 輪流關注表","Early-finisher tasks 提早完成者的任務"],
   pros:"不需要特別設備，任何教材都能搭配；流程固定後，省下來的時間可以拿來練英文，學生開口的機會也變多。",
   cons:"開學前幾週要花時間訓練，看起來進度較慢；分組時容易吵、容易用中文聊天；個別回饋的量還是有限。影片以原則和短片段為主，沒有示範一堂完整的大班課。",
   tw:["國高中一班約三十人上下，比影片說的少，但座位密、進度趕，同樣適用：直接用現有的排或前後四人當固定小組，不必搬桌椅。","組內每人編 1–4 號：先讓小組討論答案，再抽「第幾組、幾號」回答。每個人都可能被抽到，就不會只有同樣幾個人舉手。","選一個英文口令全學期固定使用，例如老師說 One, two, three, eyes on me，學生回 One, two, eyes on you；第一週每節都練。","作文和翻譯不必每份都細改：先讓學生用三項檢查表互看（主詞動詞、時態、拼字），老師每次只細改一組，幾週輪完全班。","程度落差大時，同一份課文準備「必做」和「挑戰」兩層任務，提早寫完的人直接做挑戰題，不用乾等。","課室英語和班規做成中英對照海報，上課直接指著海報提醒，比每次重新解釋省時。"],
   subs:[["0–1 分", "開場背景：各地學校增開英語課，班級越來越大，50–75 人並不少見。大班如何影響教與學是研究問題，老師不一定答得出來，但可以檢視自己的教學技巧與班級經營，把現況做到最好。", "Demand for English has grown and classes of 50–75 are common; teachers can focus on techniques that make the best of it."], ["1–2 分", "本單元的三個角度：教學規劃、課堂學習系統、學生行為。第一段先談規劃：營造關懷支持的環境、課程結構清楚；一開始做診斷測驗，並協助學生設定目標、找到適合自己的學習策略。", "Three angles: planning, classroom systems, behavior. Start with structured lessons, diagnostic tests and student goals."], ["2–3 分", "把學生看成能力各異、仍在進步的人，不要貼標籤；記名字或用名牌，讓學生覺得自己重要。每天鎖定一部分學生個別關注，兩三天輪完全班。", "Avoid labels, learn names or use name cards, and rotate individual attention over two to three days."], ["3–4 分", "給學生在框架內選擇的自由，請他們幫忙班務、互相幫助。接著第二段談教室空間：擺設要配合課程，可能的話留出走動空間，並建立平靜、期望清楚的環境。", "Give students choices and responsibility; arrange the room to fit the lesson and allow movement."], ["3–4 分", "一位老師示範用組名管理：叫 Stars 回答問題，去圖書館或語言教室時由 Birds 先走；她挑離門最近的組先出發，避免樓梯上一團亂。", "One teacher uses team names to call on students and to send the group nearest the door out first."], ["4–5 分", "開學時持續訓練，學生才能順利換活動、快速進出小組。課堂片段：每桌都有一位先和老師讀過鮭魚資料的小專家，負責告訴組員鮭魚屬於哪一類動物，然後大家湊在一起討論。", "Early training makes transitions smooth; in a clip, each table's salmon expert shares information before the group confers."], ["5–6 分", "老師用口令收回注意力，再抽顏色與號碼，被抽到的學生代表回答（硬骨魚）。旁白接著強調例行公事要明確並確實遵守；一位老師說，每天流程相同，一天就會很順。", "An attention signal, then a color and number pick who answers; consistent daily routines make the day run smoothly."], ["5–6 分", "具體做法：說明與指令簡短清楚；點名、訂正作業、收發紙張都有固定流程；上課一開始就把當天流程寫在黑板上。", "Keep directions brief, set routines for attendance, homework and papers, and post the day's agenda."], ["6–7 分", "活動要有目的，並替提早完成的人準備自主活動。帶好幾個大班時用一致的流程；教案可用模板，但要保留彈性。把大班切成小單位，讓學生選擇專題與組員，並展示作品。", "Plan purposeful and early-finisher tasks, reuse flexible templates, form smaller units and display student work."], ["7–8 分", "第三段談行為：老師有權威，但要用得有選擇、有智慧；公平對待、不羞辱學生。主動預防勝過事後反應，規則要清楚並一體適用，也可以讓學生自己訂出共同遵守的公約。", "Use authority wisely, treat students fairly, be proactive and consistent; students can help write the rules."], ["8–9 分", "一位老師從第一天就教學生先收拾再換到下一站。其他做法：把班規用母語和英語張貼；用獎勵與同儕鼓勵，例如頒發「超級科學家」獎；違規後果要公平、就事論事地執行；個別問題盡量留到課後。", "Teach clean-up from day one, post bilingual rules, use rewards, apply consequences calmly and postpone individual issues."], ["9–10 分", "在教案裡安排有目的的走動機會；行為問題一再出現時找出原因；和行政、同事討論全校一致的做法。最後回顧本單元的三個角度。", "Build in movement, look for causes of repeated problems and work toward school-wide consistency."], ["9–10:17", "結語：這個難題沒有萬用配方，但靠仔細規劃、前後一致，再加一點創意，可以讓擁擠的班級多一點小鎮般的親近與歸屬感。片尾提醒可參考配套手冊。", "There is no single recipe, but planning, consistency and creativity can build a sense of community."]],
   quiz:[["影片用哪三個角度談大班經營？","教學規劃、課堂學習系統（空間、分組、例行公事），以及學生行為／紀律。"],["班級人數多，老師要怎麼讓每個學生都得到個別關注？","輪流：每天特別關注一部分學生，兩三天內輪完全班；也可以用名牌幫助自己記住學生。"],["「主動預防」（proactive）在行為管理上是什麼意思？","先訂好清楚的規則與期望，並對所有學生一致執行，而不是等問題發生才處理。"]],
   discuss:[["Which classroom routine costs you the most time, and how could you train students to run it?","哪一個課堂流程最花你的時間？你可以怎麼訓練學生自己完成？"],["How do you make sure quiet students also get a chance to speak in a large class?","在大班裡，你怎麼確保安靜的學生也有開口的機會？"]]},
 { id:"feedback", vid:"7YcJiEvbakA", dur:"12:43", icon:"🩹",
   en:"Learner Feedback & Error Correction (Formative Assessment)", zh:"學習回饋與糾錯策略（形成性評量）", tag:"先判斷・再選方法・鼓勵為先",
   origin:"University of Oregon × 美國國務院師訓系列「Shaping the Way We Teach English」第 5 單元。這是給回饋與糾錯的觀點和技巧，不是單一教學法，可以搭配任何教學法使用。",
   cc:"📺 本片是人工英文字幕（CC），播放器預設開啟。",
   gist:"學生說錯或寫錯，要不要改、什麼時候改、怎麼改？影片先區分形成性與總結性評量，再提出判斷流程：錯誤怎麼來的、屬於哪一類、有沒有妨礙理解，然後選擇當場糾正、延後糾正，或先放過。核心是讓教室成為「可以犯錯」的地方。",
   teacher:"診斷者與鼓勵者：先找出錯誤的原因和類型，再選合適的回饋方式，並營造不怕犯錯的氣氛。",
   student:"願意嘗試的人：把犯錯當成學習過程，練習自己檢查、自己修正，也和同學互相幫忙。",
   steps:["判斷錯誤怎麼來的：猜的、粗心，還是真的沒弄懂規則或用法","如果真的是語言錯誤，再分類：字彙、文法、發音，或語用（說法不合場合）","問自己：這個錯誤有沒有讓人聽不懂？為了流暢和溝通，哪些可以先放過？","活動正在練準確度，就考慮當場處理：手勢、無聲嘴型、快速改正、換句話重說、請學生澄清或再說一次","活動重點是流暢度，就延後處理：先記下錯誤，結束後再給個人、小組或全班回饋","盡量留時間讓學生自己改，或和同學、小組一起改","寫作先看流暢度和整體看不看得懂，再處理大小寫、標點這類細節","好幾個人犯同樣的錯，就停下來對小組或全班重新說明，不要只糾正個人"],
   principles:["形成性評量回答「我目前做得如何？怎麼進步？」；總結性評量則總結整體表現，例如學期總成績","回饋方式要同時符合錯誤類型和當下情境","不是每個錯都要改：先處理妨礙溝通的錯誤","犯錯與反覆嘗試是正面的學習行為，不是壞表現","鼓勵多於打擊：學生有動機、有自信、有成就感時，更願意使用英文","給回饋前先想學生的感受與文化背景：他是不是很久沒開口了？當眾糾正會不會讓他難堪？"],
   techniques:["Gestures / silent mouthing 手勢或無聲嘴型提示","Quick correction 快速改正","Reformulation 換成正確說法重說一次","Clarification request 請學生澄清","Repetition request 請學生再說一次","Delayed correction 先記錄、活動後再回饋","Recording & self-reflection 錄音錄影後自我反思","Self-edit checklist 自我檢查表","Peer feedback 同儕回饋"],
   pros:"不需要額外教材，任何課型都能用；有了判斷順序，老師不必每錯必改，學生也比較敢開口。",
   cons:"要在幾秒內判斷，需要經驗；換句話重說很自然，但學生不一定察覺自己被糾正；同儕互改需要先訓練。影片以原則和短片段為主，寫作部分只有簡短說明，沒有完整示範。",
   tw:["口說活動開始前先告訴學生這次的重點，例如「這一輪只看過去式」，老師就只處理過去式，其他錯誤先記下來。","分組對話時老師拿一張紙巡堂，只記句子、不記名字；最後五分鐘把三到四句寫上黑板，全班一起找錯。這樣有糾錯，又不會讓誰丟臉。","學生說 He go to school yesterday，可以回 Oh, he went to school yesterday? 再請他用完整句子說一次，確認他真的注意到差別。","學測作文練習的初稿先看內容和段落是否清楚，只圈一到兩類重複出現的錯誤，讓學生自己改；定稿再打分數。","自我檢查表用中英對照的三題就好：主詞動詞一致嗎？時態一致嗎？句首大寫、句尾有標點嗎？交作文前先自己勾，再和同學交換看。","小考除了分數，多寫一句「下次可以怎麼做」，例如「先找時間副詞，再決定時態」，考卷就多了形成性評量的功能。"],
   subs:[["0–1 分", "先分清兩種評量：形成性是學習途中的回饋，讓學生知道目前做得如何、怎麼改進；總結性是總結整體表現，例如課程總成績。本單元談形成性回饋的原則，以及口說和寫作的做法。", "Formative evaluation guides students along the way; summative evaluation sums up overall performance, such as a final grade."], ["1–2 分", "給回饋前先了解錯誤的原因：是猜的、粗心，還是真的誤解規則。若是語言錯誤，再看是字彙、文法、發音還是語用，然後選適合錯誤類型與情境的方法。", "Find out why the error happened, decide what type it is, and match the feedback to both type and context."], ["1–2 分", "接著問：哪些錯誤在這個情境裡重要？有沒有妨礙理解？為了流暢與溝通，哪些值得先放過？", "Ask which errors block understanding and which can be overlooked for the sake of fluency."], ["2–3 分", "課堂片段：老師請學生再說一次 folder，說好了馬上肯定。旁白建議盡量讓學生自己改，或和同伴、小組一起改；最重要的是多鼓勵、少打擊。", "A teacher has a student repeat \"folder\"; let learners self-correct or edit with peers, and encourage above all."], ["3–4 分", "第一位老師的班上程度差很多。這位老師在學年中和家長面談，請家長鼓勵孩子參與，之後課堂參與明顯增加；老師說教學本身其實沒什麼改變。", "After one teacher asked parents to encourage participation, many more children joined in, though the teaching itself barely changed."], ["3–4 分", "這位老師傳達的訊息是：犯錯沒關係，我們就是從錯誤中學習；不練習，就學不會或學得慢很多。", "The message: mistakes are fine because we learn from them, and without practice learning is slow."], ["4–5 分", "另一位老師讓學生依學習風格分組設計練習題，各組交換作答，再由出題的小組收回來檢查，學生因此也成為給回饋的人。", "Another teacher has groups write exercises, swap them, and then check the other groups' answers."], ["5–6 分", "兩位老師的共同點是營造可以犯錯的氣氛，讓學生互相幫忙、互相訂正。接著談口說任務：從打招呼、問路、說故事，到表達觀點、辯論和演戲。", "Both classrooms make mistakes acceptable; speaking tasks then range from greetings and stories to debates and plays."], ["6–7 分", "當場回饋的片段：學生一起重述划獨木舟、釣到魚的故事。老師用問題引導，把學生的話接成正確的 caught the fish，再請學生說出完整句子。", "Students retell a canoe-trip story while the teacher prompts, supplies \"caught the fish\" and asks for a full sentence."], ["7–8 分", "學生答錯「什麼時候去」時，老師沒有直接給答案，而是重問 when 並舉星期一為例，學生便想到是週末；介系詞也在對話中改成 on the weekend。", "When a student misreads \"when,\" the teacher re-asks with an example, and the phrase becomes \"on the weekend.\""], ["8–9 分", "故事說完全班鼓掌。旁白整理：老師混用了直接改正、換句話重說和請學生澄清，老師和同學也用手勢幫忙說話的人接下去。", "The teacher blended correction, reformulation and clarification requests, and gestures helped the speaker continue."], ["9–10 分", "當場糾正適合學生正在表現時用，例如手勢、嘴型、快速改正。延後糾正則不打斷學生：先記下錯誤，之後再以口頭或書面回饋；也可以錄音錄影，讓學生自我反思。", "On-the-spot techniques work during performance; delayed correction avoids interruption and can use notes or recordings."], ["10–11 分", "寫作回饋：提供範例、自我檢查表和參考資源；先看流暢度與整體理解，不要先挑機械性的小錯；過程中留時間自我修正和同儕回饋。", "For writing, offer models and checklists, put fluency and meaning before mechanics, and allow time for self and peer feedback."], ["11–12 分", "老師可以自問：這真的是錯嗎？是不是很多人都犯？有沒有影響溝通？現在練的是準確度嗎？該當場改、延後改，還是不處理？會不會冒犯到學生？", "Questions to ask: is it really wrong, is it common, does it affect communication, and should I correct now, later or not at all?"], ["12–12:43", "結語：有效的回饋就是預想學生可能犯的錯、發生時做出診斷，再用合適又能鼓勵學生繼續的方式回應。片尾提醒可參考配套手冊。", "Effective feedback anticipates errors, diagnoses them, and responds in a fitting way that keeps students going."]],
   quiz:[["形成性評量和總結性評量有什麼不同？","形成性是學習途中的回饋，告訴學生目前如何、怎麼進步；總結性是總結整體表現，例如課程總成績。"],["當場糾正和延後糾正各適合什麼時候？","正在練準確度、可以快速提示時適合當場糾正；重視流暢、不想打斷學生時，先記下錯誤，活動後再回饋。"],["影片建議寫作回饋先看什麼？","先看流暢度與整體能不能理解，再處理大小寫、標點這類機械性錯誤。"]],
   discuss:[["Think of an error you corrected recently. Did it block communication, or could you have let it go?","回想你最近糾正的一個錯誤：它真的妨礙溝通嗎？還是其實可以先放過？"],["How do your students usually react when you correct them in front of the class, and what could you try instead?","你當著全班糾正學生時，他們通常有什麼反應？可以改用什麼方式？"]]}
];

const COMPARE = [
 ["方法","老師角色","學生角色","重點","更正錯誤","一句話"],
 ["ALM 聽說","示範者","模仿者","句型、習慣","立刻糾正","多練就會自動化"],
 ["CLL 社群","諮商師","主動決定者","安全感、學生字彙","重述，不威脅","先讓人放心"],
 ["TPR 全身反應","指令發出者","動作回應者","理解先於說話","重複指令","動起來再開口"],
 ["Suggestopedia","暗示者／表演者","放鬆投入者","氛圍、音樂、想像","輕描淡寫","放鬆就學得好"],
 ["Silent Way","沉默引導者","自我發現者","自我修正","用手勢讓學生自改","老師少說，學生多練"],
 ["CLT 溝通式","促進者","溝通者","意義與流暢","容忍，之後再處理","為了溝通而學"],
 ["YL 兒童英語","安排者／示範者","動手做的參與者","歌謠、動作、例行公事","多示範、多重複（影片未談糾錯）","動起來、玩中學"],
 ["大班教學","規劃者／系統建立者","分擔責任的組員","分組、例行公事、一致的規則","學生自己檢查、互相檢查","流程先練熟，時間留給英文"],
 ["回饋與糾錯","診斷者／鼓勵者","嘗試者／自我修正者","判斷錯誤、選對時機與方式","當場、延後或先放過，看情境決定","先讓人敢說，再幫他說對"]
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
.mt-sub{display:grid;grid-template-columns:92px 1fr;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line,#e6dccd);font-size:14px;line-height:1.55}
.mt-sub .t{font-weight:700;color:var(--brick,#c0583f);font-size:12.5px;background:none;border:0;padding:0;text-align:left;cursor:pointer;font-family:inherit;text-decoration:underline dotted}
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
        <p class="mt-cc">${m.cc?esc(m.cc):"📺 播放器預設開啟英文字幕（YouTube 自動產生）。"}要中文：設定 ⚙ → 字幕 → 自動翻譯 → 中文。　<a href="${yt}" target="_blank" rel="noopener">YouTube ↗</a></p>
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
    ${m.tw?`<h4>🇹🇼 台灣教學現場怎麼用</h4><ul>${m.tw.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:""}
    <details open><summary>📝 字幕重點（依影片時間，中英對照）</summary>
      <div class="mt-subs">${m.subs.map(s=>`<div class="mt-sub"><button type="button" class="t" title="從這裡開始播放" onclick="mtSeek('${m.id}','${m.vid}',${parseInt(s[0],10)||0})">▶ ${esc(s[0])}</button><span>${esc(s[1])}<span class="en">${esc(s[2])}</span></span></div>`).join("")}</div>
      <p class="mt-cc">時間為影片中的大約分鐘，內容是依字幕整理的重點改寫，不是逐字稿；完整字幕請在播放器開啟 CC。</p></details>
    <details><summary>✅ 複習小測 Quick review（點開看答案）</summary>
      ${m.quiz.map(q=>`<div class="mt-qa">Q：${esc(q[0])}<span class="a">A：${esc(q[1])}</span></div>`).join("")}</details>
    <details><summary>💬 反思問題 Reflect</summary>
      ${m.discuss.map(q=>`<div class="mt-qa">${esc(q[0])}<span class="a">${esc(q[1])}</span></div>`).join("")}</details>
  </section>`;
}

window.mtSeek = function(mid, vid, min){
  const el = document.querySelector("#mt-"+mid+" .mt-player"); if(!el) return;
  mtPlay(el, vid, min*60);
  el.scrollIntoView({behavior:"smooth", block:"center"});
};
window.mtPlay = function(el, id, start){
  el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1${start?"&start="+start:""}&rel=0&cc_load_policy=1&cc_lang_pref=en&hl=zh-TW" title="Language Teaching Methods" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;fullscreen" allowfullscreen></iframe>`;
  el.style.cursor = "default"; el.onclick = null;
};

window.tcMethodsBody = function(){
  injectCss();
  return `<p class="mt-intro">影片來自 American English（美國國務院）× Diane Larsen-Freeman「Language Teaching Methods」六集系列（1990），共約 2 小時，示範六種經典英語教學法，且都用「房子」當共同主題，方便比較。　<a href="${PLAYLIST}" target="_blank" rel="noopener">整個播放清單 ↗</a>　第 7 個起為每週新增的主題，來源寫在各卡片的 🕰 說明裡。</p>
    <div class="mt-nav">${METHODS.map((m,i)=>`<a href="#mt-${m.id}" onclick="event.preventDefault();document.getElementById('mt-${m.id}').scrollIntoView({behavior:'smooth',block:'start'})">${m.icon} ${i+1}. ${esc(m.zh)}</a>`).join("")}<a href="#mt-compare" onclick="event.preventDefault();document.getElementById('mt-compare').scrollIntoView({behavior:'smooth',block:'start'})">📊 方法比較</a></div>
    ${METHODS.map(card).join("")}
    <section class="card mt-card" id="mt-compare"><h3 style="margin:0 0 10px">📊 各種方法一次比較 Side by side</h3>
      <div class="mt-wrap"><table class="mt-cmp"><thead><tr>${COMPARE[0].map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${COMPARE.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="mt-cc">Language Teaching Methods 系列結尾的提醒（Larsen-Freeman）：這些只是選項，請用你自己的信念、經驗與學生的需求去「過濾」，連你不喜歡的技巧也能幫你釐清自己為何那樣教。</p></section>`;
};
window.METHODS_DATA = METHODS;
})();
