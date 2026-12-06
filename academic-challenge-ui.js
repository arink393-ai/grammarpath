/* The host supplies session-bound progress storage; no real account is modified by tests. */
function academicAccount(){const user=currentUser();return user&&(user.id||user.email?.toLowerCase())||null;}
function academicOwned(){return !!window.AcademicChallenge&&AcademicChallenge.owned(store.data,academicAccount());}
let ACADEMIC_BUYING=false;
async function academicUnlock(){
  if(ACADEMIC_BUYING)return;
  const account=academicAccount(),key=STORE_KEY;
  if(!account){openAuthModal();return;}
  if(academicOwned()){renderAcademicChallenge();return;}
  const balance=store.data.cans;
  if(!Number.isSafeInteger(balance)||balance<AcademicChallenge.COST){toast('罐罐不足，需累積至 1,000 罐才能解鎖。');return;}
  if(!confirm('花費 1,000 個罐罐，永久解鎖「高階論文挑戰」？確認後扣除，之後使用不再收費。'))return;
  ACADEMIC_BUYING=true;
  try{
    const commit=()=>{
      if(academicAccount()!==account||STORE_KEY!==key)return {ok:false,reason:'account'};
      // Re-read after confirmation/lock acquisition so a second tab cannot charge a completed purchase again.
      const raw=localStorage.getItem(key);
      const latest=raw?Object.assign(store.defaults(),JSON.parse(raw)):store.data;
      const result=AcademicChallenge.purchase(latest,account);
      if(!result.ok)return result;
      localStorage.setItem(key,JSON.stringify(result.data)); // Complete balance + entitlement in one write; may throw.
      store.data=result.data;store.save();paintHeader();return result;
    };
    const result=navigator.locks?.request?await navigator.locks.request('eci-academic-'+account,commit):commit();
    if(academicAccount()!==account||STORE_KEY!==key)return;
    if(!result.ok){toast(result.reason==='account'?'帳號已切換，未解鎖。':'罐罐不足或餘額無效，未扣除。');renderAcademicChallenge();return;}
    toast(result.charged?'已扣除 1,000 罐，永久解鎖成功。':'此帳號已解鎖，不再扣罐。');
    if(CLOUD.on&&CLOUD.user)CLOUD.scheduleSync();
    renderAcademicChallenge();
  }catch(error){
    if(academicAccount()===account&&STORE_KEY===key&&academicOwned()){toast('解鎖已保存在此裝置；同步恢復後會更新帳號進度。');renderAcademicChallenge();}
    else toast('解鎖未完成，請檢查本機儲存空間後重試。');
  }
  finally{ACADEMIC_BUYING=false;}
}
function academicLive(ta){
  const count=document.getElementById('academicWords');if(count)count.textContent=(ta.value.match(/\b[\w'-]+\b/g)||[]).length+' words';
  if(!academicOwned()||!ACADEMIC_GC||!window.EnglishCatUI)return;
  EnglishCatUI.live(ta,'academicPanel',ACADEMIC_GC);
}
function renderAcademicChallenge(){
  const owned=academicOwned(),balance=Number.isSafeInteger(store.data.cans)&&store.data.cans>=0?store.data.cans:0;
  if(!owned){
    const enough=balance>=1000;
    app.innerHTML=`<div class="view verb-forms"><div class="crumb"><a href="#/home">Home</a> › 高階論文挑戰</div><div class="eyebrow">Academic Writing Challenge</div><h1 class="display">高階論文挑戰</h1><p class="lede">練習研究缺口、摘要與討論段落，使用進階文字檢查、正式語氣建議、保護詞與修正比較。</p><section class="vf-sec" aria-label="高階論文挑戰解鎖"><h2>🔒 尚未解鎖</h2><p>花費 <b>1,000 個罐罐</b>永久解鎖，同一帳號之後使用不再扣除。</p><p>目前有 <b>${balance.toLocaleString()}</b> 罐${enough?'':`，還差 <b>${(1000-balance).toLocaleString()}</b> 罐`}。</p><button type="button" class="btn btn-primary" onclick="academicUnlock()" ${enough?'':'disabled'}>🥫 花費 1,000 罐解鎖</button><p class="vf-sub">先閱讀確認視窗再決定是否花費。解鎖狀態會隨此帳號的學習進度保存與同步。</p><a href="#/daily">回每日練習累積罐罐</a></section></div>`;
    return;
  }
  app.innerHTML=`<div class="view verb-forms"><div class="crumb"><a href="#/home">Home</a> › 高階論文挑戰</div><div class="eyebrow">Academic Writing Challenge · 已解鎖</div><h1 class="display">高階論文挑戰</h1><p class="lede">已永久解鎖，本次使用不再扣罐。從一段學術文字開始，先確認論點，再檢查表達。</p><section class="vf-sec"><h2>選擇本次挑戰</h2><label for="academicTopic">段落任務</label><select id="academicTopic" onchange="academicTopicChange(this.value)" style="font:inherit;padding:10px;max-width:100%"><option value="gap">研究問題與缺口 · 150–250 words</option><option value="abstract">研究摘要 · 150–250 words</option><option value="discussion">討論與限制 · 200–300 words</option></select><p id="academicTask">交代已知研究、指出具體缺口，再說明你的研究問題；不要把推測寫成已證明的事實。</p><label for="academicText">學術英文草稿</label><textarea id="academicText" rows="9" maxlength="20000" style="display:block;width:100%;box-sizing:border-box;padding:12px;font:inherit;font-size:16px;line-height:1.7;margin-top:8px" placeholder="Write your research gap, abstract, or discussion here…" oninput="academicLive(this)"></textarea><p id="academicWords" aria-live="polite">0 words</p><button type="button" class="btn btn-ghost" onclick="academicCopy()">複製草稿</button><p class="vf-sub">草稿只保留在這個頁面，離開前請複製；不會自動提交或上傳。</p><div id="academicPanel"></div></section><section class="vf-sec"><h2>論文自我檢核</h2><p>此功能提供有限離線文字建議，不會審查研究真偽或驗證引用。</p><label><input type="checkbox"> 論點與證據相符，沒有誇大因果或結論</label><br><label><input type="checkbox"> 引用、數字、姓名及日期已核對</label><br><label><input type="checkbox"> 已說明研究限制，保留適當的不確定性</label></section></div>`;
  if(window.EnglishCatUI&&ACADEMIC_GC){const ta=document.getElementById('academicText');EnglishCatUI.session(ta).options={context:'academic',intent:'formal',protectedTerms:[]};EnglishCatUI.render(document.getElementById('academicPanel'),'',ta.id,ACADEMIC_GC);}
  else document.getElementById('academicPanel').textContent='檢查模組未載入，請重新整理後重試；不會再次扣罐。';
}
function academicTopicChange(value){const task=document.getElementById('academicTask');if(task)task.textContent={gap:'交代已知研究、指出具體缺口，再說明你的研究問題；不要把推測寫成已證明的事實。',abstract:'簡述目的、方法、主要結果與意涵；不得為了摘要完整而虛構尚未取得的結果。',discussion:'解釋結果與既有研究的關係、替代解釋和限制，避免把相關性直接寫成因果。'}[value]||'';}

async function academicCopy(){
  if(!academicOwned())return;
  const text=document.getElementById('academicText')?.value||'';
  if(!text.trim()){toast('先輸入草稿再複製。');return;}
  try{await navigator.clipboard.writeText(text);toast('已複製草稿。');}catch(error){toast('無法自動複製，請選取草稿後手動複製。');}
}
