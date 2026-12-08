/* Simpan semua file aplikasi supaya tetap bisa dibuka tanpa sinyal di Dieng.
   Naikkan VERSI setiap kali isi aplikasi diubah. */
var VERSI = "dieng26-1.0";
var FILE = ["./", "index.html", "css/app.css", "js/data.js", "js/engine.js", "js/app.js", "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(FILE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== VERSI; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
/* Ambil dari jaringan dulu (supaya data terbaru), pakai simpanan kalau tidak ada sinyal. */
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok && (new URL(e.request.url).origin === location.origin || /fonts\.(googleapis|gstatic)\.com/.test(e.request.url))) {
      var salinan = r.clone(); caches.open(VERSI).then(function (c) { c.put(e.request, salinan); });
    }
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || caches.match("index.html"); });
  }));
});
