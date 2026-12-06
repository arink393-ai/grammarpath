/* English Cat browser adapter. Rules and parity fixtures are generated from Swift. */
(function (root) {
  'use strict';
  const catalog = typeof module === 'object' && module.exports ? require('./english-cat-rules.js') : root.EnglishCatRules;
  if (!catalog || catalog.schemaVersion !== 1) return;
  const titles = {grammar:'文法',spelling:'拼字',collocation:'常用搭配',idiom:'口語慣用語',tone:'語氣調整'};
  const escape = text => String(text).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const normalized = text => text.toLowerCase().replace(/’/g,"'").replace(/can't/g,'can not').replace(/cannot/g,'can not').replace(/won't/g,'will not').replace(/shan't/g,'shall not').replace(/n't/g,' not');
  const tokens = (text, regex) => (text.match(regex)||[]).map(word=>word.toLowerCase());
  function allows(original, replacement) {
    return JSON.stringify(tokens(original,/\d+(?:[.,:/-]\d+)*%?/g)) === JSON.stringify(tokens(replacement,/\d+(?:[.,:/-]\d+)*%?/g)) &&
      JSON.stringify(tokens(normalized(original),/\b(?:not|never|no|can|could|may|might|must|shall|should|will|would)\b/g)) === JSON.stringify(tokens(normalized(replacement),/\b(?:not|never|no|can|could|may|might|must|shall|should|will|would)\b/g));
  }
  function options(value={}) { return {context:value.context||'general',intent:value.intent||'neutral',protectedTerms:(value.protectedTerms||[]).filter(term=>typeof term==='string'&&term.length)}; }
  function protectedRanges(text, value) {
    const rules = options(value).protectedTerms.map(term=>new RegExp(escape(term),'giu'));
    rules.push(/`[^`]*`/gu,/https?:\/\/[^\s]+/giu,/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/giu);
    return rules.flatMap(regex=>Array.from(text.matchAll(regex),match=>({i:match.index,j:match.index+match[0].length})));
  }
  function suggestions(text, value) {
    if(typeof text!=='string')return [];
    const opt=options(value), protectedSpans=protectedRanges(text,opt), result=[];
    for(const rule of catalog.rules) {
      if(rule.contexts.length && !rule.contexts.includes(opt.context) && !rule.intents.includes(opt.intent))continue;
      if(!rule.contexts.length && rule.intents.length && !rule.intents.includes(opt.intent))continue;
      const regex=new RegExp(rule.pattern,'giu');
      for(const match of text.matchAll(regex)) {
        const i=match.index,j=i+match[0].length;
        if(protectedSpans.some(range=>range.i<j&&i<range.j))continue;
        const original=match[0];
        let replacement=original.replace(new RegExp(rule.pattern,'iu'),rule.replacement);
        const letters=Array.from(original).filter(letter=>/\p{L}/u.test(letter));
        if(letters.every(letter=>letter===letter.toUpperCase()))replacement=replacement.toUpperCase();
        else if(original[0] && original[0]!==original[0].toLowerCase())replacement=replacement[0].toUpperCase()+replacement.slice(1);
        if(original===replacement||!allows(original,replacement))continue;
        result.push({id:rule.id+'-'+i,ruleID:rule.id,i,j,original,replacement,explanation:rule.explanation,kind:rule.kind,usage:rule.usage,meaningWarning:rule.meaningWarning,requiresConfirmation:!!rule.meaningWarning,isStyle:rule.kind!=='grammar'&&rule.kind!=='spelling',source:text});
      }
    }
    return result;
  }
  function apply(item,text,value,confirmed=false) {
    if(!item||item.source!==text||item.requiresConfirmation&&!confirmed||!allows(item.original,item.replacement))return null;
    const current=suggestions(text,value).find(next=>next.id===item.id&&next.replacement===item.replacement);
    return current ? text.slice(0,item.i)+item.replacement+text.slice(item.j) : null;
  }
  function transform(text,value,predicate) {
    let output=text;
    for(let n=0;n<100;n++) {
      const item=suggestions(output,value).find(predicate);
      if(!item)break;
      const next=apply(item,output,value);if(next===null)break;output=next;
    }
    return output;
  }
  function corrected(text,value) { return transform(text,value,item=>!item.isStyle&&!item.requiresConfirmation); }
  function natural(text,value) { return transform(corrected(text,value),value,item=>item.kind==='collocation'&&!item.requiresConfirmation); }
  const api={catalog,titles,options,allows,protectedRanges,suggestions,apply,corrected,natural};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.EnglishCat=api;
})(typeof globalThis!=='undefined'?globalThis:this);
