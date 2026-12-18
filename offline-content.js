(function(root){
  const CACHE='eci-offline-v1';
  const CORE=['index.html','exams.html','ted.html','ted-data.js?v=1','art/cat-dex/meme-cats-atlas.webp','art/cat-dex/meme-cats-atlas-2.webp','art/cat-dex/meme-cats-atlas-3.webp','art/island/cats-1.webp','art/island/cats-2.webp','art/island/cats-3.webp','art/island/cats-4.webp','art/nouns/bread-photo.webp','art/nouns/cheese-photo.webp','art/nouns/concepts.webp','art/nouns/count-mass.webp','art/nouns/foods-1.webp','art/nouns/foods-2.webp','art/nouns/foods-3.webp','art/nouns/meat-photo.webp','art/nouns/sand-jelly.webp','art/fables/aesop-belling-cat.webp','art/fables/aesop-bundle-sticks.webp','art/fables/aesop-crow-pitcher.webp','art/fables/aesop-fox-crow.webp','art/fables/aesop-fox-grapes.webp','art/fables/aesop-frogs-ox.webp','art/fables/aesop-goose-golden-egg.webp','art/fables/aesop-hare-tortoise.webp','art/fables/aesop-lion-mouse.webp','art/fables/aesop-milkmaid-pail.webp','art/fables/aesop-shepherd-wolf.webp','art/fables/aesop-wind-sun.webp','art/vocab/unit42.webp','art/writing/beach.jpg','art/writing/classroom.jpg','art/writing/dinner.jpg','art/writing/market.jpg','art/writing/park.jpg','art/breeds/abyssinian.webp','art/breeds/american-curl.webp','art/breeds/american-shorthair.webp','art/breeds/bengal.webp','art/breeds/birman.webp','art/breeds/bombay.webp','art/breeds/british-longhair.webp','art/breeds/british-shorthair.webp','art/breeds/burmese.webp','art/breeds/cornish-rex.webp','art/breeds/devon-rex.webp','art/breeds/egyptian-mau.webp','art/breeds/exotic-shorthair.webp','art/breeds/himalayan.webp','art/breeds/japanese-bobtail.webp','art/breeds/laperm.webp','art/breeds/maine-coon.webp','art/breeds/munchkin.webp','art/breeds/norwegian-forest-cat.webp','art/breeds/ocicat.webp','art/breeds/oriental-shorthair.webp','art/breeds/persian.webp','art/breeds/pixie-bob.webp','art/breeds/ragdoll.webp','art/breeds/russian-blue.webp','art/breeds/scottish-fold.webp','art/breeds/siamese.webp','art/breeds/siberian.webp','art/breeds/singapura.webp','art/breeds/somali.webp','art/breeds/sphynx.webp','art/breeds/tonkinese.webp','art/breeds/turkish-angora.webp','art/breeds/turkish-van.webp','daily.css?v=17','adventure.css?v=10','lesson-notes.css?v=3','homework.css?v=14','nouns-art.css?v=4','academic-challenge.js?v=1','progress-sync.js?v=2','word-checkin.js?v=2','curriculum-loader.js?v=15','lesson-notes.js?v=21','hana-talk.js?v=2','homework.js?v=21','student-info.js?v=11','usage.js?v=2','ving-game.js?v=1','offline-content.js?v=19','daily.js?v=18','adventure.js?v=10','vocab/books.js?v=6','vocab/pictures.js?v=11','vocab-quest.js?v=20','english-cat.css?v=ec-c0573933d8c8','english-cat-rules.js?v=ec-c0573933d8c8','english-cat-engine.js?v=ec-c0573933d8c8','english-cat-bridge.js?v=ec-c0573933d8c8','english-cat-ui.js?v=ec-c0573933d8c8','academic-challenge-ui.js?v=1','gc-dict.js?v=2','gc-tips.js?v=1','gc-coach.js?v=2','curriculum/basic.json?v=25','curriculum/intermediate.json?v=25','curriculum/advanced.json?v=25','curriculum/notes/basic.json?v=21','curriculum/notes/intermediate.json?v=21','curriculum/notes/advanced.json?v=21','vocab/','vocab/style.css?v=5','vocab/books.js','vocab/catalog.js?v=3','vocab/book-loader.js?v=3','offline-content.js?v=9','vocab/account-storage.js?v=2','vocab/level-test.js?v=1','vocab/app.js?v=19','readings/2026-07.json?v=43d27007','readings/2026-08.json?v=e1353e21','readings/2026-09.json?v=8cf04711','readings/2026-10.json?v=e71f4b40','readings/2026-11.json?v=37d9d4e0','readings/2026-12.json?v=1758af2b','readings/2027-01.json?v=73aeda91','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'];
  // 單字補充資料（英美音標、派生、詞根、同義詞），跟著單字書一起下載
  const INFO=['vocab/info/a.js?v=13','vocab/info/b.js?v=13','vocab/info/c.js?v=13','vocab/info/d.js?v=13','vocab/info/e.js?v=13','vocab/info/f.js?v=13','vocab/info/g.js?v=13','vocab/info/h.js?v=13','vocab/info/i.js?v=13','vocab/info/j.js?v=13','vocab/info/k.js?v=13','vocab/info/l.js?v=13','vocab/info/m.js?v=13','vocab/info/n.js?v=13','vocab/info/o.js?v=13','vocab/info/p.js?v=13','vocab/info/q.js?v=13','vocab/info/r.js?v=13','vocab/info/s.js?v=13','vocab/info/t.js?v=13','vocab/info/u.js?v=13','vocab/info/v.js?v=13','vocab/info/w.js?v=13','vocab/info/y.js?v=13','vocab/info/z.js?v=13'];
  function createManager(base,cacheStorage,request){
    const urls=options=>[...CORE,...(options?.largeBook?['vocab/data/'+options.bookId+'.js?v=3',...INFO]:[])].map(path=>new URL(path,base).href);
    return {
      async ready(options){const cache=await cacheStorage.open(CACHE);return (await Promise.all(urls(options).map(url=>cache.match(url)))).every(Boolean);},
      async download(options,onProgress=()=>{}){
        const cache=await cacheStorage.open(CACHE),list=urls(options);let done=0;
        for(const url of list){
          const response=await request(url,{cache:'reload'});
          if(!response.ok)throw new Error('Download failed');
          await cache.put(url,response);onProgress(++done,list.length);
        }
      }
    };
  }
  if(typeof module==='object'){module.exports={createManager,CORE,INFO,CACHE};return;}
  const base=new URL('.',document.currentScript.src);
  const manager=createManager(base,caches,(...args)=>fetch(...args));
  if('serviceWorker' in navigator)navigator.serviceWorker.register(new URL('sw.js',base)).catch(()=>{});
  const active=new Map();
  root.OfflineContent={mount(element,options={}){
    if(!element)return;
    const title=options.bookTitle?'、目前選擇的單字書「'+options.bookTitle+'」':'';
    element.innerHTML='<h2>離線教材</h2><p class="small">下載範圍：文法課程與練習、基礎單字書'+title.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))+'。影片、線上發音、圖片與雲端同步仍需網路。教材儲存在此瀏覽器，清除網站資料後需重新下載。</p><button type="button" class="btn">下載離線教材</button><p role="status" aria-live="polite">正在確認下載狀態…</p>';
    const button=element.querySelector('button'),status=element.querySelector('[role=status]');
    if(!('serviceWorker' in navigator)||!root.isSecureContext){button.disabled=true;status.textContent='此瀏覽器目前不支援離線教材。';return;}
    const key=options.largeBook?options.bookId:'core';
    const report=(done,total)=>{status.textContent='下載中 '+done+' / '+total;};
    button.onclick=async()=>{
      button.disabled=true;status.textContent='準備下載…';
      try{
        if(!active.has(key))active.set(key,manager.download(options,report).finally(()=>active.delete(key)));
        await active.get(key);
        await navigator.serviceWorker.ready;
        if(!await manager.ready(options))throw new Error('Incomplete download');
        status.textContent='已下載，可離線使用上述教材。';button.textContent='重新下載／更新';
      }catch(e){status.textContent='下載未完成。請檢查網路與儲存空間後重試；已保存的進度不受影響。';}
      finally{button.disabled=false;}
    };
    manager.ready(options).then(ready=>{if(button.disabled)return;status.textContent=ready?'已下載，可離線使用上述教材。':'尚未完整下載。請在離線前按下載。';if(ready)button.textContent='重新下載／更新';}).catch(()=>{status.textContent='無法存取離線儲存空間，請檢查瀏覽器設定。';});
  }};
})(typeof window==='undefined'?{}:window);
