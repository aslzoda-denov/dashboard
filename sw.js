// Aslzoda panel — oddiy service worker.
// Har doim avval internetdan oladi; internet bo'lmasa oxirgi saqlangan nusxani ko'rsatadi.
const CACHE = "aslzoda-panel-v1";
const SHELL = ["./", "index.html", "manifest.json", "belgi-192.png", "belgi-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Yangilash uchun qo'shilgan "&t=..." belgisini olib tashlab saqlaymiz,
// shunda har bir varaqning oxirgi nusxasi bitta joyda turadi.
function key(req) {
  const u = new URL(req.url);
  u.searchParams.delete("t");
  return u.toString();
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key(e.request), copy)); }
        return res;
      })
      .catch(() => caches.match(key(e.request)))
  );
});
