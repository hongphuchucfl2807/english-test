/* English Test: makes the student page installable and lets it open again without internet.
   Only this website's own files are kept (the page and its icons). Requests to the test server (answers, scores)
   and to other websites are never touched: they always go straight to the internet. */
var CACHE = 'english-test-v1';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // the test server and other sites: not touched
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) {
    // the page: always the newest from the internet; the kept copy only when there is no internet
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {   // round 57: ask GitHub again (a quick check) so a reload gets the newest page
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put('./index.html', copy); }); }
      return res;
    }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req); }));
});
