/* GC-compatible facade: keeps island-only rules and delegates shared rules to EnglishCore. */
(function(root){
  'use strict';
  const engine=typeof module==='object'&&module.exports?require('./english-cat-engine.js'):root.EnglishCat;
  function createBridge(legacy,{canUse=()=>true}={}){
    if(!engine)return legacy;
    function check(text,value={}){
      if(!canUse()||!text)return [];
      const spans=engine.protectedRanges(text,value);
      const native=engine.suggestions(text,value);
      const shared=native.filter(item=>item.isStyle||!native.some(next=>!next.isStyle&&next.i<=item.i&&next.j>=item.j&&(next.j-next.i)>(item.j-item.i))).map(item=>({...item,fix:item.replacement,snip:item.original,sev:item.isStyle?'warn':'err',cat:engine.titles[item.kind],msg:item.explanation,shared:true}));
      const old=legacy.check(text).filter(item=>!spans.some(range=>range.i<item.j&&item.i<range.j)&&!shared.some(next=>!next.isStyle&&next.i<item.j&&item.i<next.j)).map(item=>{
        const safe=engine.allows(text.slice(item.i,item.j),item.fix||'');
        const ambiguous=item.cat==='be＋動詞';
        return {...item,sev:ambiguous?'warn':item.sev,source:text,shared:false,isStyle:false,requiresConfirmation:ambiguous||!safe,blocked:!safe,
          meaningWarning:!safe?'此項會改變否定、數字或承諾標記，請自行確認後手動修改。':ambiguous?'進行式或拿掉 be 代表不同句意，請先確認你要表達的意思。':null};
      });
      return shared.concat(old).sort((a,b)=>a.i-b.i||a.j-b.j);
    }
    function apply(item,text,value={},confirmed=false){
      if(!canUse()||!item||item.source!==text||item.requiresConfirmation&&!confirmed)return null;
      if(item.shared)return engine.apply(item,text,value,confirmed);
      if(item.blocked||item.j<=item.i||item.fix===undefined)return null;
      const fresh=check(text,value).some(next=>!next.shared&&next.i===item.i&&next.j===item.j&&next.fix===item.fix&&next.msg===item.msg&&!next.blocked);
      return fresh?text.slice(0,item.i)+item.fix+text.slice(item.j):null;
    }
    function autofix(text,value={}){
      if(!canUse())return text;
      let output=text;
      for(let n=0;n<100;n++){
        const item=check(output,value).find(next=>!next.isStyle&&!next.requiresConfirmation&&!next.blocked&&next.fix!==undefined&&next.fix!==''&&next.j>next.i);
        if(!item)break;
        const next=apply(item,output,value);if(next===null||next===output)break;output=next;
      }
      return output;
    }
    return {check,autofix,apply,shared:true,engine,get authorized(){return canUse();}};
  }
  const api={createBridge,engine};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.EnglishCatBridge=api;
})(typeof globalThis!=='undefined'?globalThis:this);
