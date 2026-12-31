# 閱讀文章來源檔（2026-10-27 起）

每日閱讀、每週重點閱讀的**完整內容都在這個資料夾**，依月份分檔：`readings/<YYYY-MM>.json`（以文章的 `day`，沒有的話用 `date` 判斷月份）。

`index.html` 只保留不含內文的目錄（`READINGS`，每篇約 150 字元），學生打開文章時才下載該月份的檔案，所以網站不會隨著每天新增文章越變越大。

## 新增或修改一篇文章

1. 打開對應月份的 `readings/<YYYY-MM>.json`（沒有就新建一個，內容是 `[ … ]` 陣列），加入一篇。欄位跟以前完全一樣：
   `id / cat / topic / zh / src / date / day / week / tag / icon / levels.{a,b,c}{title,cefr,text[],gloss[],q[]} / discuss[] / proper[]`
   - 每日閱讀：給 `day`（例 `"2026-11-03"`）。
   - 每週重點：給最新的 `week` 標籤（例 `"11/2–11/8"`），就會自動成為「本週重點」。
2. 執行 `python3 tools/build_readings.py`：先把每篇的正確答案位置**平均分散到 A–D**（自動調整選項順序，重跑結果不變；`--check` 會擋下沒分散的），再檢查資料（三個程度、題目答案索引、id 不重複、月份放對檔），並更新 `index.html` 的目錄。
3. 執行 `python3 tools/sync_assets.py`，把 `sw.js` 的 `CACHE` 名稱加一版。
4. 只提交自己改的檔案（`readings/…json`、`index.html`、`offline-content.js`、`sw.js`），不要用 `git add -A`。
5. 要真人語音：`./update.sh`（Kokoro 產生 MP3，只會提交音檔與 RD_AUDIO 清單）。

`tests/content-loading.test.cjs` 會檢查 `index.html` 的目錄和這裡的檔案是否一致；忘了第 2 步測試就會失敗。

## 出題提醒

- 正確答案不用自己排 A/B/C/D，建置時會自動平均分散。
- 每題至少放一個「陷阱選項」：文章裡真的有、但不是主旨的細節；照抄原文字詞但意思錯的；太絕對（always / only / all）的；因果顛倒的。避免一看就知道錯的搞笑選項。
- 每個選項都要從文章取材，讓學生得回去讀才能排除：數字換成文中另一個數字（年齡、比分、年份）、張冠李戴（文中另一個人／地點）、半對半錯、真的但不是本題問的、太誇大（cures all / always）。不要放文章完全沒提的選項。
- **選項長度要差不多**：正確答案不能總是最長的那個（學生會「挑最長的」猜對）。建置時會檢查：正確答案比所有誘答都長超過 3 個字就會報錯，把一個誘答寫長一點（同樣從文章取材）即可。
- 每個程度 6 題：主旨、細節、細節、字義、推論（C 為字義／推論／語氣／篇章）＋最後 1 題 **素養題**（`t` 用 `素養 Application` 或 `素養 Evaluation`）：把文章用在生活情境（「你家想養狗，哪個選擇最符合文意？」），或判斷一則標題、說法、證據是否站得住（「有標題說……根據文章這準確嗎？」）。

## 學習單的翻譯題（2026-11 起）

- **A1–A2 引導式翻譯**：`levels.a.gt = [{"en": 原文句子, "zh": 中文翻譯, "b": [要挖空的字…]}]`，4 句，挑含本篇單字的短句；`b` 放 1–2 個關鍵字（單字表的字優先），學習單會顯示首字母＋字母數。沒有 `gt` 的文章，A1–A2 學習單會改回「討論與寫作」。
- **B1–B2 整句翻譯**：`levels.b.tr = [{"en": 原文句子, "zh": 中文翻譯}]`，3 句（9–24 字、分散在不同段落）；提示字會自動從單字表抓。
- **B1–B2 文意選填**：不需要資料，自動用同篇 A1–A2 文章挖掉 A1–A2 單字表的字，字庫再補 B／C 單字當誘答。
- `en` 必須和文章裡的句子一字不差。

## 全文翻譯（2026-11 起）

- `levels.<a|b|c>.tz = ["第一段中文", "第二段中文", …]`：跟 `text` **一段對一段**（段數要一樣，建置會檢查）。聽力更正遊戲全部改完後會顯示中英對照全文。沒有 `tz` 的文章會顯示「翻譯準備中」。

## 片語・慣用語（2026-11 起）

- `levels.<a|b|c>.ph = [{"p": 片語原形, "k": 類型, "zh": 中文意思, "m": 本文寫法(選填), "ex": 新例句, "exzh": 例句翻譯}]`
- 數量：A1–A2 3–4 個、B1–B2 4–6 個、C1–C2 5–8 個（建置會檢查）。
- 挑「學生寫作、說話用得到」的片語：片語動詞、介系詞片語、轉折語、常用搭配詞、慣用語；不要挑冷僻的。
- `m`：文章裡的實際寫法和原形不同時才填（如 p=`take part in`、m=`took part in`），建置會確認找得到；文章頁會用 m 在內文畫虛線、自動抓出原句。
- `exzh` 預設隱藏，學生點「看翻譯」才出現——先讓學生自己理解例句。

## 文章結構（2026-11-25 起）

文章頁標題下有「🧭 顯示文章結構」按鈕，按下後會把主旨句、主題句、支持論述、結論句用顏色標出來，並顯示中文主旨。**每篇新文章的三個程度都要附上**：

- `levels.<a|b|c>.st = {"m": 主旨句, "mz": 中文主旨, "t": [各段主題句…], "c": 結論句}`
- `m`、`t`、`c` 都要**逐字照抄**原文的一整句（建置會檢查找不找得到）。沒有明寫主旨句或結論句就填 `""`，頁面會提示「要自己歸納」或「用事實收尾」。
- `mz`：一句話的中文主旨（必填），寫成學生能拿來回答主旨題的樣子。
- `t`：通常是第 2 段到倒數第 2 段的段首句；段首只是問句、引子或例子時，改挑真正說出該段重點的那句。主旨句已經是那段重點時，不必重複列進 `t`。
- 支持論述**不用標**：第一段和最後一段以外、沒被標到的句子都會自動顯示成支持論述；首尾段若列了主題句，也會這樣處理。
- 判斷原則：主旨句回答「整篇最想說什麼」，主題句回答「這一段在講什麼」，結論句收尾並呼應主旨。新聞稿的主旨常在第一段（導言），理論文章常在第一段末或最後一段。
- 沒有 `st` 的文章不會出現按鈕，建置時也會列出提醒。

## 句子結構：主詞／動詞（2026-12-27 起）

文章頁有「🟦🟥 顯示句子結構（主詞・動詞）」按鈕：每個子句的主詞塗藍底、動詞塗紅底。資料是 `levels.<a|b|c>.sx`，**不用手寫**，新增或修改文章後執行：

    uv run tools/gen_sv.py

- 只會補「還沒有 sx」或「內文改過」的程度（`--all` 全部重算）。第一次會自動下載 spaCy 與英文模型（約 1 GB），之後用快取，整站約 1–2 分鐘。
- 改過 `text` 卻沒重跑，`build_readings.py --check` 會報「句子結構 sx 過期」；沒有 sx 的文章只是不出現按鈕，建置時會列出提醒。
- 順序：寫好文章 → `uv run tools/gen_sv.py` → `python3 tools/build_readings.py` → `python3 tools/sync_assets.py`。

## 讀前暖身：背景知識卡＋讀前預測（2026-12-31 起）

文章頁在 Step 1 背單字之前有「🔮 讀前暖身」：幾張中文背景知識卡，加上 3 句英文敘述讓學生讀前先猜「對／錯」；讀完文章後，在文章下方「讀後對照預測」揭曉答案和說明。學習單也有一份（學生版讀前、讀後各勾一次；教師版顯示答案）。**需要手寫**：

- `bg = [[標題, 說明], …]`（**文章層級**，三個難度共用）：2–3 張。寫讀這篇需要的背景（人物是誰、地點在哪、專有名詞或概念是什麼），**不要洩漏預測題的答案**，也不要寫文章裡的新聞細節（那是要讀的內容）。每張說明 1–2 句中文。
- `levels.<a|b|c>.pg = [[英文敘述, 中文翻譯, true 或 false, 讀後說明], …]`（**每個難度各寫一組**）：剛好 3 句，不能全對或全錯（通常 2 對 1 錯或 1 對 2 錯）。
  - 對錯要**依「這個難度」的內文**判斷：三個難度內容不同（C 級常是不同切入角度的評論），不要把 A 級的句子直接抄到 B、C。
  - 英文要比該級內文簡單；錯的句子要改寫文章裡的一個事實（數字、人物、原因、結果）讓它變錯，不要寫文章根本沒提的事。
  - 讀後說明用中文，說出文章裡的正確事實（錯的句子寫正確答案是什麼），不要寫「第幾段」（三個難度段落不同）。
  - 順序自己打亂，不要每次都把對的放前面。
- 建置會檢查格式；缺 `bg` 或任何一級缺 `pg` 會在建置時列出提醒（不會擋建置，但新文章請補齊）。

## 指涉・連接詞（2026-12-31 起）

文章頁有「🔗 顯示指涉・連接詞」按鈕：連接詞（However、because、for example…）依功能分七色（轉折・因果・補充・舉例・時間順序・條件・總結），點了看意思和讀法；代名詞（it、they、this、which…）畫紫紅虛線，學生點它、再點文章裡它指的字。資料是 `levels.<a|b|c>.cr`，**不用手寫**，新增或修改文章後執行：

    uv run tools/gen_cr.py

- 只會補「還沒有 cr」或「內文改過」的程度（`--all` 全部重算；`--show 文章id` 只印出標註、不寫檔，方便檢查）。第一次會自動下載 spaCy 與 LingMess 指涉模型（約 2.5 GB），之後用快取。
- 連接詞用 spaCy 句法分析排除非連接用法；代名詞用 LingMess 指涉解析找先行詞，關係代名詞看關係子句修飾的名詞；找不到先行詞（虛主詞 It、指後面的）就不標。
- 改過 `text` 卻沒重跑，`build_readings.py --check` 會報「指涉＆連接詞 cr 過期」；沒有 cr 的文章只是不出現按鈕，建置時會列出提醒。
- 順序：寫好文章 → `uv run tools/gen_sv.py` → `uv run tools/gen_cr.py` → `python3 tools/build_readings.py` → `python3 tools/sync_assets.py`。

## 證據句（2026-12-30 起）

閱讀測驗每題可以附 `ev`：支持正確答案的原文句子。學生作答時可以先「📍 標出我的根據」，對完答案後按「📍 看證據句」，文章會把證據句標成綠色，並比對學生有沒有找對。

- `levels.<a|b|c>.q[i].ev = ["原文整句", …]`，1–2 句，**逐字照抄**文章裡的一整句（建置會檢查）。
- 主旨題：主旨句（沒有就放各段主題句）。字義題：該字所在的句子。指涉題：代名詞那句＋它指的那句。細節題：寫到正確答案的那句。推論／素養題：推論所根據的句子。真的要綜合全文判斷才填 `[]`。
- **新文章請直接手寫 `ev`**（你最清楚答案根據哪一句）。忘了寫的題目可以用 `python3 tools/gen_ev.py` 自動補（依 why 引用的段落和英文、正確選項的關鍵字比對），補完請抽看。

## 長難句拆解（2026-12-30 起）

文章下方有「🧩 長難句拆解」：挑本篇最長、最難的一句，先只看主幹，再一層一層把修飾語加回來，最後給整句翻譯；學習單也有練習題（學生版）和括號編號解答（教師版）。

- `levels.<a|b|c>.ls = [{"en": 原句, "p": [[片段, 層級], …], "s": [{"k": 類型, "m": 說明}, …], "zh": 整句翻譯}]`，每個程度 1 句。
- `en` 逐字照抄原文一整句；`p` 的片段接起來要等於 `en`；層級 `0`＝主幹，`1…n`＝第幾步加回的修飾語（同一層可以分好幾段，例如插入語前後兩半）。`s` 的第 i 個就是層級 i 的類型和說明。
- 類型用：介系詞片語、關係子句、分詞片語、分詞構句、不定詞片語、副詞子句、副詞片語、同位語、同位語子句、名詞子句、對等子句、插入語、形容詞片語、with 附帶狀況、獨立分詞構句、比較子句。
- 挑句原則：主幹拿掉修飾語後要**通順完整**（不要挑 turned X into Y 這種拿掉後半就不通的）；避開倒裝句、問句、引號裡的句子，也不要挑學習單翻譯題（tr／gt）已經用的句子。
- 寫法：`uv run tools/gen_ls.py <文章id>` 會列出前 3 個候選和自動拆好的 JSON，挑一個拆得對的、補上 `zh`（必要時改 k／m）再貼進去。建置會檢查格式。

## 對齊會考／學測（2026-11-20 起）

**A1–A2 ＝ 會考難度；B1–B2 ＝ 學測難度。** C1–C2 維持進階延伸。

### 新文章的選題與篇幅
- **長度**：A 級 **180–250 字**（會考長篇閱讀）、B 級 **300–380 字**（學測閱讀測驗）、C 級 380–480 字。
- **文體要多樣**：
  - 會考常見的**實用文本**：公告、廣告、海報、電子郵件、行程表、菜單、簡短圖表說明。每週至少 1 篇 A 級用這類格式寫，例如「博物館活動公告」「交換學生的 email」。
  - 學測常見的**說明文**：科普、環境、健康、科技與社會議題；也要有**論說文**（正反意見、作者立場），這樣才能出作者態度和段落目的的題目。
- **主題**：貼近台灣中學生生活與時事（校園、家庭、台灣在地議題、國際新聞、節慶文化）。避免太冷門、需要大量背景知識才讀得懂的題材。

### 出題藍圖（每級 6 題）
| 題號 | A 級（會考） | B 級（學測） |
|---|---|---|
| 1 | 主旨／最佳標題 What is the reading mainly about? | 主旨／最佳標題 Which is the best title for the passage? |
| 2 | 綜合判斷 According to the reading, which is TRUE? | 細節 Which of the following is true according to the passage? |
| 3 | 指涉 What does "it/they" in paragraph N refer to? **或** 順序 Which is the right order? | 段落目的 What is the purpose of paragraph N? **或** 作者態度 **或** 指涉 |
| 4 | 字義 What does the word "___" mean here? | 字義 The word "___" in paragraph N is closest in meaning to ___. |
| 5 | 推論 What can we learn from the reading? | 推論 What can be inferred from the passage? |
| 6 | 素養（生活應用） | 素養（評估說法或證據） |

- 題型標籤 `t` 用：`主旨` `細節` `指涉` `順序` `字義` `推論` `語氣` `篇章` `素養`（加英文），💡 技巧提示會自動對應。學生的「📊 我的題型分析」和老師後台「全班統計」也靠這個標籤統計，建置時用了其他標籤會報錯。
- 「which is TRUE」的四個選項要分別對應文章不同段落，錯的選項用：換掉數字或人名、說得太絕對、把因果顛倒。
- B 級選項要**換句話說**（paraphrase），不要直接照抄原句；A 級可以較貼近原文用字。
- 順序題：列出 (a)(b)(c) 三件事，選項是不同的排列順序。

## 🧠 理論與效應 Ideas & Theories（2026-11-21 起）

- `cat: "ideas"`、`tag: "Ideas 理論"`。分類頁 `#/reading/topic/ideas`。
- **排程**：每週固定一篇放進每日閱讀——**每週三**（給 `day`）。不綁日期的常駐文章只給 `date`（不放 `day`／`week`），放在 `date` 月份的檔案。
- **範圍**：心理效應、思考陷阱／邏輯、學習與動機、科學與社會。
- **已寫（勿重複）**：barnum-effect、placebo-effect、confirmation-bias、sunk-cost-fallacy、forgetting-curve、maslow-hierarchy、butterfly-effect、tragedy-of-the-commons、halo-effect、pygmalion-effect、survivorship-bias、anchoring-effect、growth-mindset、flow、pareto-principle、goodharts-law、spotlight-effect、mere-exposure-effect、availability-heuristic、occams-razor、marshmallow-test、zeigarnik-effect、asch-conformity、matthew-effect、ikea-effect、cognitive-dissonance、gamblers-fallacy、framing-effect、parkinsons-law、ten-thousand-hours、broken-windows、streisand-effect、bystander-effect、dunning-kruger、peak-end-rule、hindsight-bias、testing-effect、social-loafing。新增後請把 id 補進這一行。
- **候選題目**：墨菲定律、霍桑效應（含爭議）、損失規避、基本歸因謬誤、虛假共識效應、稟賦效應、誘餌效應、間隔效應、自我實現預言、鳥籠效應、刻板印象威脅（含爭議）、心理抗拒。
- **寫法**：
  - A：用生活例子講清楚概念，再加一個經典實驗。
  - B：加入研究細節和限制。
  - C：加入批評、修正與爭議。
  - 寫出研究者與年份，不確定的數字不要寫；有爭議的理論要把爭議寫進去。
  - 素養題讓學生把理論套到生活，或判斷某個說法是否站得住。
- **語音**：常駐的 ideas 文章用 `node tools/gen_audio.mjs --cat=ideas` 只錄這個分類（不會動到其他文章）。
- **圖示**：`RD_ART` 已有 crystal、pill、magnifier、ticket、curve、pyramid、butterfly、field、halo、plane、anchor、sprout、pie、target、spotlight、note、razor、marshmallow、checklist、lines、snowball、box、grapes、coin、glass、hourglass、stairs、window、camera，可重用或新增。

## 📝 每月複習卷（2026-12-05 起）

每月一份 **B1–B2** 總複習，範圍＝當月的 ⭐ 本週重點（`week` 落在該月的文章）。資料放 `reviews/<YYYY-MM>.json`，寫好後在 index.html 的 `MR_LIST` 加一筆 `{m, label, open, v}`（`open`＝學生開始看得到的日期，通常是當月最後一週重點的週一；**改了 json 要把 `v` 加 1**，不然瀏覽器會用舊檔）。範本：`reviews/2026-11.json`。

題型（比照學測）與資料格式：
- `mcq`（一、詞彙 10 題；二、文法 10 題）：`{q:"…___…", opts[4], a, why, src?(文章 id), pt?(文法重點)}`。詞彙題的字取自當月文章 B/C 級 gloss。
- `cloze`（三、綜合測驗 2 篇×5 格）：`passages[{title, text[], items[{opts[4], a, why}]}]`，文中空格寫 `[[1]]…[[5]]`。
- `bank`（四、文意選填 2 篇×5 格）：`passages[{title, text[], bank[7], ans[5], why[5]}]`，**bank 順序要打亂，答案不可照 A→E 排**。
- `struct`（五、篇章結構 4 格）：`{title2, text[], opts[5](多一個干擾句), ans[4], why[4]}`。
- `mixed`（六、混合題）：`{title2, text[], items[]}`，item `t` = `fill`（`blanks[{label, ans[可接受答案]}]`）／`multi`（`opts`, `a[]`）／`short`（`ref`, `keys`）。
- `trans`（七、翻譯 2 題）：`{zh, ref[], keys, pts}`。`keys` 是「每組任一個字出現就算」的關鍵字組，只做提示，最後以老師批改為準。

出題注意：句子自己寫、不要整句照抄文章；ABCD 答案分布要平均；混合題短文的事實要查證。題號由程式自動連續編。

**聽力測驗（2026-12-06 起，放在 sections 第一個）**：`{type:"listen", key:"listen", title:"聽力測驗 Listening", tip, parts:[{name:"第一部分　基本問答", tip, items[4]}, {name:"第二部分　言談理解", tip, items[4]}]}`。item：`{say:[["W"|"M", "句子"], …], q?(第二部分的問題), opts[4], a, why, zh}`。題號自動編「聽 1–8」。寫好後先啟動 Kokoro，再跑 `node tools/gen_review_audio.mjs <YYYY-MM>` 產生 `audio/review/<月>/L<n>-<句>.mp3`（W＝af_heart、M＝am_michael、問題旁白＝bm_george），音檔要一起 commit。

**詳解與中譯（教師版每題下方＋線上交卷後顯示）**：mcq／listen 每題加 `zh`（填入正確答案後的整句中譯；聽力是 W：…／M：… 的稿子中譯，第二部分最後加「問：…」）；cloze／bank 每篇加 `zh:[每段中譯]`；struct、mixed 加 `zh:[每段中譯]`（篇章結構要把正確的句子填進去再翻）。bank 每格都要有 `why`。
