/* Virtual-currency unlock; account storage and cloud snapshot sync are owned by the host app. */
(function(root){
  'use strict';
  const KEY='academic-paper-challenge',COST=1000;
  const validBalance=value=>Number.isSafeInteger(value)&&value>=0;
  function owned(data,account){return !!account&&data?.unlocked?.[KEY]===true&&data?.featurePurchases?.[KEY]?.cost===COST;}
  function purchase(data,account){
    if(!account)return {ok:false,reason:'login'};
    if(owned(data,account))return {ok:true,charged:0,data};
    if(!validBalance(data?.cans))return {ok:false,reason:'balance'};
    if(data.cans<COST)return {ok:false,reason:'insufficient',short:COST-data.cans};
    return {ok:true,charged:COST,data:{...data,cans:data.cans-COST,unlocked:{...data.unlocked,[KEY]:true},featurePurchases:{...data.featurePurchases,[KEY]:{cost:COST,version:1}}}};
  }
  // Two devices buying this same permanent item should pay for one item, not two.
  function duplicateSpend(base,local,remote){
    const paid=data=>data?.unlocked?.[KEY]===true&&data?.featurePurchases?.[KEY]?.cost===COST;
    return !paid(base)&&paid(local)&&paid(remote)?COST:0;
  }
  const api={KEY,COST,owned,purchase,duplicateSpend};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademicChallenge=api;
})(typeof globalThis!=='undefined'?globalThis:this);
