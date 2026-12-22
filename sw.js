// 聞くトレ：オフライン用のしくみ
// ★更新するときは、下の VERSION の数字を1つ上げてからアップロードしてください
const VERSION = "3.54.0";
const CACHE = "kikutore-" + VERSION;
const FILES = [
  "./", "./index.html", "./kurai_hissan.html", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png",
  "./pdf.min.mjs", "./pdf.worker.min.mjs", "./pdf-lib.min.js",
  "./kanji_g1.json", "./kanji_g2.json", "./kanji_g3.json", "./kanji_g4.json", "./kanji_g5.json", "./kanji_g6.json", "./kanji_bushu.json"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("kikutore-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// ネットにつながっていれば新しい版を取りに行き、つながっていなければ保存済みの版を使う
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request, {cache: "no-cache"}).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("./index.html")))
  );
});
