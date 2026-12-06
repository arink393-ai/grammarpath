(function(root){
  'use strict';
  const sessions=new WeakMap();
  const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function session(ta){if(!sessions.has(ta))sessions.set(ta,{options:{context:'general',intent:'neutral',protectedTerms:[]},history:[],internal:false,timer:null,preview:false,status:''});return sessions.get(ta);}
  function live(ta,panelId,gc){const state=session(ta);clearTimeout(state.timer);if(!state.internal){state.history=[];state.status='';}state.timer=setTimeout(()=>{const panel=document.getElementById(panelId);if(panel&&ta.isConnected!==false)render(panel,ta.value,ta.id,gc);},350);}
  function commit(ta,panel,text,gc,status){
    if(gc.authorized===false){panel.innerHTML="";return;}
    const state=session(ta),before=ta.value;if(before===text)return;
    state.history.push({before,after:text});if(state.history.length>50)state.history.shift();
    ta.value=text;state.internal=true;
    try{ta.dispatchEvent(new Event('input',{bubbles:true}));}finally{state.internal=false;}
    state.status=status;clearTimeout(state.timer);render(panel,ta.value,ta.id,gc);
  }
  function undo(ta,panel,gc){if(gc.authorized===false){panel.innerHTML="";return;}const state=session(ta),last=state.history[state.history.length-1];if(!last||ta.value!==last.after){state.history=[];state.status='原文已更新，無法復原這次修正。';render(panel,ta.value,ta.id,gc);return;}
    state.history.pop();ta.value=last.before;state.internal=true;try{ta.dispatchEvent(new Event('input',{bubbles:true}));}finally{state.internal=false;}
    clearTimeout(state.timer);state.status='已復原上次修正。';render(panel,ta.value,ta.id,gc);
  }
  function select(name,label,items,value){return '<label>'+label+'<select data-gc-'+name+'>'+items.map(([key,title])=>'<option value="'+key+'"'+(key===value?' selected':'')+'>'+title+'</option>').join('')+'</select></label>';}
  function render(panel,text,taId,gc){
    const ta=document.getElementById(taId);if(!ta)return;
    if(gc.authorized===false){panel.innerHTML="";return;}
    const state=session(ta),shared=!!gc.shared,opt=state.options;clearTimeout(state.timer);
    if(!text.trim()&&taId!=='gcIn'){panel.innerHTML='';return;}
    const issues=text.length>20000?[]:gc.check(text,opt),safe=issues.some(item=>!item.isStyle&&!item.requiresConfirmation&&!item.blocked&&item.fix!==undefined&&item.fix!==''&&item.j>item.i);
    const errors=issues.filter(item=>item.sev==='err').length;
    const controls=shared?'<div class="ecg-controls">'+select('context','使用情境',[['general','一般'],['chat','日常聊天'],['business','商務郵件'],['academic','正式寫作']],opt.context)+select('intent','表達意圖',[['neutral','保留原語氣'],['gentleFollowUp','委婉催進度'],['formal','正式表達'],['friendly','輕鬆親切']],opt.intent)+'<label class="ecg-terms">保護姓名／術語<input data-gc-terms maxlength="500" placeholder="例如 Amy, English Cat，以半形逗號分隔" value="'+escape(opt.protectedTerms.join(', '))+'"></label></div>':'';
    const cards=issues.slice(0,100).map((item,index)=>{
      const actionable=shared&&gc.apply&&item.fix!==undefined&&item.j>item.i&&!item.blocked;
      const source=item.shared?'學術寫作建議':'貓咪島補充規則';
      return '<article class="ecg-card '+(item.sev==='err'?'ecg-error':'ecg-style')+'"><div class="ecg-category">'+escape(item.cat||'提醒')+' · '+source+'</div><div class="ecg-change"><span>'+escape(item.snip)+'</span>'+(item.fix!==undefined&&item.j>item.i?'<strong>'+escape(item.fix||'移除重複內容')+'</strong>':'')+'</div><p>'+escape(item.msg)+'</p>'+(item.usage?'<p class="ecg-muted">'+escape(item.usage)+'</p>':'')+(item.meaningWarning?'<p class="ecg-risk">'+escape(item.meaningWarning)+'</p>':'')+(actionable?'<button type="button" class="btn btn-ghost" data-gc-apply="'+index+'">'+(item.requiresConfirmation?'確認意思後採用':'採用這一處')+'</button>':'')+'</article>';
    }).join('');
    const canUndo=state.history.length&&state.history[state.history.length-1].after===text;
    const preview=shared&&text.trim()?'<details data-gc-preview'+(state.preview?' open':'')+'><summary>比較修正版（不會自動套用）</summary>'+(state.preview?'<h3>最小修正</h3><div class="ecg-preview">'+escape(gc.autofix(text,opt))+'</div><h3>自然搭配</h3><div class="ecg-preview">'+escape(gc.engine.natural(gc.autofix(text,opt),opt))+'</div><p class="ecg-muted">自然搭配仍需逐項採用；語氣改寫不會混入最小修正。</p>':'')+'</details>':'';
    let output=panel.querySelector('[data-gc-output]');
    if(!output){
      panel.innerHTML='<section class="ecg-panel" aria-label="高階論文挑戰文字檢查"><div class="ecg-brand">🐈 '+(shared?'高階論文挑戰 · 本機離線檢查':'文法檢查暫未載入')+'</div>'+controls+'<div data-gc-output></div></section>';
      output=panel.querySelector('[data-gc-output]');
      panel.querySelector('[data-gc-context]')?.addEventListener('change',event=>{state.options.context=event.target.value;render(panel,ta.value,taId,gc);});
      panel.querySelector('[data-gc-intent]')?.addEventListener('change',event=>{state.options.intent=event.target.value;render(panel,ta.value,taId,gc);});
      const updateTerms=event=>{const terms=event.target.value.split(',').map(word=>word.trim()).filter(Boolean);if(JSON.stringify(terms)!==JSON.stringify(state.options.protectedTerms)){state.options.protectedTerms=terms;render(panel,ta.value,taId,gc);}};
      panel.querySelector('[data-gc-terms]')?.addEventListener('input',updateTerms);
      panel.querySelector('[data-gc-terms]')?.addEventListener('change',updateTerms);
    }
    output.innerHTML='<div class="ecg-actions">'+(shared?'<button type="button" class="btn" data-gc-batch'+(!safe||text.length>20000?' disabled':'')+'>套用最小修正</button><button type="button" class="btn btn-ghost" data-gc-undo'+(!canUndo?' disabled':'')+'>復原</button>':'')+'</div><p class="ecg-status" role="status" aria-live="polite">'+escape(state.status||(text.length>20000?'文字較長，請分成 20,000 字元以內檢查。':text.trim()?issues.length?errors+' 個可能錯誤 · '+(issues.length-errors)+' 個用法／格式提醒':'目前沒有支援規則的建議，不代表全文正確。':'輸入英文後即可檢查；內容不會因文法檢查而上傳。'))+'</p>'+cards+(issues.length>100?'<p>先顯示前 100 項，修正後可繼續檢查。</p>':'')+preview+'<p class="ecg-muted">此檢查使用有限離線規則，不是論文評審或完整 AI 校對。姓名與術語請加入保護詞；數字、日期、否定與承諾會比對保留。請確認原意，重要內容可交由老師檢視。論點、引用、研究設計與學術誠信仍需自行確認。</p>';
    panel.querySelector('[data-gc-batch]')?.addEventListener('click',()=>{if(ta.value!==text){render(panel,ta.value,taId,gc);return;}commit(ta,panel,gc.autofix(text,state.options),gc,'已套用最小修正；未套用可選用法或語氣改寫。');});
    panel.querySelector('[data-gc-undo]')?.addEventListener('click',()=>undo(ta,panel,gc));
    panel.querySelectorAll('[data-gc-apply]').forEach(button=>button.addEventListener('click',()=>{
      const item=issues[Number(button.dataset.gcApply)];
      if(ta.value!==text){state.status='文字已更新，請使用新建議。';render(panel,ta.value,taId,gc);return;}
      const confirmed=!item.requiresConfirmation||root.confirm(item.meaningWarning+'\n\n原文：'+item.snip+'\n建議：'+item.fix+'\n\n確定採用？');
      if(!confirmed)return;
      const value=gc.apply(item,ta.value,state.options,confirmed);
      if(value===null){state.status='建議已失效或觸及原意保護，未修改文字。';render(panel,ta.value,taId,gc);return;}
      commit(ta,panel,value,gc,'已採用這一處，可復原。');
    }));
    const details=panel.querySelector('[data-gc-preview]');
    details?.addEventListener('toggle',()=>{if(state.preview!==details.open){state.preview=details.open;render(panel,ta.value,taId,gc);}});
  }
  root.EnglishCatUI={render,live,session,undo,commit};
})(typeof globalThis!=='undefined'?globalThis:this);
