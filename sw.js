/* English Cat Island — service worker (offline + installable PWA) */
const CACHE = "eci-v351-vocab-quiz-all-readings";
const SHELL = [
  "./",
  "./index.html",
  "./exams.html",
  "./ted.html",
  "./ted-data.js?v=1",
  "./art/cat-dex/meme-cats-atlas.webp",
  "./art/cat-dex/meme-cats-atlas-2.webp",
  "./art/cat-dex/meme-cats-atlas-3.webp",
  "./art/island/cats-1.webp",
  "./art/island/cats-2.webp",
  "./art/island/cats-3.webp",
  "./art/island/cats-4.webp",
  "./art/nouns/bread-photo.webp",
  "./art/nouns/cheese-photo.webp",
  "./art/nouns/concepts.webp",
  "./art/nouns/count-mass.webp",
  "./art/nouns/foods-1.webp",
  "./art/nouns/foods-2.webp",
  "./art/nouns/foods-3.webp",
  "./art/nouns/meat-photo.webp",
  "./art/nouns/sand-jelly.webp",
  "./art/fables/aesop-belling-cat.webp",
  "./art/fables/aesop-bundle-sticks.webp",
  "./art/fables/aesop-crow-pitcher.webp",
  "./art/fables/aesop-fox-crow.webp",
  "./art/fables/aesop-fox-grapes.webp",
  "./art/fables/aesop-frogs-ox.webp",
  "./art/fables/aesop-goose-golden-egg.webp",
  "./art/fables/aesop-hare-tortoise.webp",
  "./art/fables/aesop-lion-mouse.webp",
  "./art/fables/aesop-milkmaid-pail.webp",
  "./art/fables/aesop-shepherd-wolf.webp",
  "./art/fables/aesop-wind-sun.webp",
  "./art/vocab/unit42.webp",
  "./art/writing/beach.jpg",
  "./art/writing/classroom.jpg",
  "./art/writing/dinner.jpg",
  "./art/writing/market.jpg",
  "./art/writing/park.jpg",
  "./art/breeds/abyssinian.webp",
  "./art/breeds/american-curl.webp",
  "./art/breeds/american-shorthair.webp",
  "./art/breeds/bengal.webp",
  "./art/breeds/birman.webp",
  "./art/breeds/bombay.webp",
  "./art/breeds/british-longhair.webp",
  "./art/breeds/british-shorthair.webp",
  "./art/breeds/burmese.webp",
  "./art/breeds/cornish-rex.webp",
  "./art/breeds/devon-rex.webp",
  "./art/breeds/egyptian-mau.webp",
  "./art/breeds/exotic-shorthair.webp",
  "./art/breeds/himalayan.webp",
  "./art/breeds/japanese-bobtail.webp",
  "./art/breeds/laperm.webp",
  "./art/breeds/maine-coon.webp",
  "./art/breeds/munchkin.webp",
  "./art/breeds/norwegian-forest-cat.webp",
  "./art/breeds/ocicat.webp",
  "./art/breeds/oriental-shorthair.webp",
  "./art/breeds/persian.webp",
  "./art/breeds/pixie-bob.webp",
  "./art/breeds/ragdoll.webp",
  "./art/breeds/russian-blue.webp",
  "./art/breeds/scottish-fold.webp",
  "./art/breeds/siamese.webp",
  "./art/breeds/siberian.webp",
  "./art/breeds/singapura.webp",
  "./art/breeds/somali.webp",
  "./art/breeds/sphynx.webp",
  "./art/breeds/tonkinese.webp",
  "./art/breeds/turkish-angora.webp",
  "./art/breeds/turkish-van.webp",
  "./daily.css?v=17",
  "./adventure.css?v=10",
  "./lesson-notes.css?v=3",
  "./homework.css?v=14",
  "./nouns-art.css?v=4",
  "./academic-challenge.js?v=1",
  "./progress-sync.js?v=2",
  "./word-checkin.js?v=2",
  "./curriculum-loader.js?v=15",
  "./lesson-notes.js?v=21",
  "./hana-talk.js?v=2",
  "./homework.js?v=21",
  "./student-info.js?v=11",
  "./usage.js?v=2",
  "./ving-game.js?v=1",
  "./offline-content.js?v=19",
  "./daily.js?v=18",
  "./adventure.js?v=10",
  "./vocab/books.js?v=6",
  "./vocab/pictures.js?v=12",
  "./vocab-quest.js?v=20",
  "./english-cat.css?v=ec-c0573933d8c8",
  "./english-cat-rules.js?v=ec-c0573933d8c8",
  "./english-cat-engine.js?v=ec-c0573933d8c8",
  "./english-cat-bridge.js?v=ec-c0573933d8c8",
  "./english-cat-ui.js?v=ec-c0573933d8c8",
  "./academic-challenge-ui.js?v=1",
  "./gc-dict.js?v=2",
  "./gc-tips.js?v=1",
  "./gc-coach.js?v=2",
  "./manifest.webmanifest",
  "./vocab/",
  "./vocab/style.css?v=5",
  "./vocab/books.js",
  "./vocab/catalog.js?v=3",
  "./vocab/book-loader.js?v=3",
  "./offline-content.js?v=9",
  "./vocab/account-storage.js?v=2",
  "./vocab/level-test.js?v=1",
  "./vocab/app.js?v=19",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-180.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => /^eci-v\d+-/.test(k) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function cachedAsset(req){
  const current=await caches.open(CACHE);
  return await current.match(req) || await (await caches.open('eci-offline-v1')).match(req);
}
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  // Explicit offline downloads must fetch fresh content, not stale cached copies.
  if(req.cache === "reload" && req.mode !== "navigate")return;
  const url = new URL(req.url);

  // Page loads: network-first (always fresh when online), fall back to cached shell offline.
  if (req.mode === "navigate") {
    const scope = new URL(self.registration.scope).pathname;
    const isShell = url.pathname === scope || url.pathname === scope + "index.html";
    e.respondWith(
      fetch(req)
        .then((r) => {
          // 只有主站首頁存成 index.html；子頁（例如 vocab/）各自快取，避免蓋掉主站
          if(!r.ok)throw new Error("Page unavailable");
          const cp = r.clone();
          caches.open(CACHE).then((c) => isShell ? c.put("./index.html", cp) : c.put(req, cp));
          return r;
        })
        .catch(() => isShell
          ? cachedAsset("./index.html").then(r=>r||Response.error())
          : cachedAsset(req).then(async r=>r || (url.pathname===scope+"vocab/" || url.pathname===scope+"vocab/index.html" ? await cachedAsset("./vocab/") : null) || Response.error()))
    );
    return;
  }

  // Same-origin assets (audio, icons, etc.): stale-while-revalidate.
  if (url.origin === location.origin) {
    e.respondWith(
      cachedAsset(req).then((cached) => {
        const net = fetch(req).then((r) => {
          if (r && r.status === 200) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
          return r;
        }).catch(() => cached || Response.error());
        return cached || net;
      })
    );
    return;
  }

  // 即時資料（Supabase 資料庫/登入、字典、發音）一律走網路，不可快取，否則老師後台會看到舊資料
  if (/(^|\.)supabase\.co$|dictionaryapi\.dev$|dict\.youdao\.com$|googleapis\.com$|youglish\.com$|mymemory\.translated\.net$/.test(url.hostname) && !/fonts\.googleapis\.com$/.test(url.hostname)) return;

  // Cross-origin (Google Fonts, cdnjs, YouTube thumbs): cache-first, tolerate opaque.
  e.respondWith(
    cachedAsset(req).then((cached) => cached || fetch(req).then((r) => {
      try { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); } catch (_) {}
      return r;
    }).catch(() => cached || Response.error()))
  );
});

// 暖陽單字 BusStop 7000：上下學推播（tools/busstop_push.mjs 由 GitHub Actions 在 06:00、16:30 送出）
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "暖陽單字 BusStop 7000", {
    body: d.body || "公車進站了，來背今天的單字吧！",
    icon: "busstop/icons/icon-192.png",
    badge: "busstop/icons/icon-192.png",
    tag: d.tag || "busstop",
    renotify: true,
    data: { url: d.url || "busstop/" }
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "busstop/", self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) if (c.url.startsWith(url) && "focus" in c) return c.focus();
    return clients.openWindow(url);
  }));
});
