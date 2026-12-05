// Service worker: membuat web bisa di-install sebagai aplikasi & tetap terbuka saat offline.
// Data piutang TIDAK disimpan di sini — hanya file tampilan & library.
const CACHE = "piutang-v4";
const PRECACHE = ["./", "./index.html", "./manifest.webmanifest", "./pv-icon-192.png", "./pv-icon-512.png", "./logo.png",
  "https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js",
  "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(PRECACHE.map(u => c.add(new Request(u, { cache: "reload" }))))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
const simpan = (req, res) => { if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return res; };
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // file web sendiri: ambil versi terbaru dari GitHub, kalau offline pakai simpanan
    e.respondWith(fetch(req).then(res => simpan(req, res)).catch(() => caches.match(req).then(m => m || caches.match("./index.html"))));
  } else if (url.hostname === "cdn.jsdelivr.net") {
    // library: pakai simpanan, kalau belum ada ambil dari internet
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(res => simpan(req, res))));
  }
});
