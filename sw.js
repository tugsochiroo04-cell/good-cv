/* Good CV — tiny offline cache. Open the site from a saved copy when the signal is weak. */
var CACHE = "good-cv-2026-12-29";
var FILES = [
  "./", "index.html", "admin.html",
  "styles.css", "more.css",
  "config.js", "tips.js", "extra.js", "examples.js", "interview.js", "phrases.js",
  "app-1.js", "app-2.js", "app-3.js", "app-4.js", "app-5.js", "app.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf("/api/") === 0) return;

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (hit) return hit;
        if (req.mode === "navigate") {
          return caches.match(url.pathname.indexOf("admin") !== -1 ? "admin.html" : "index.html");
        }
        return Response.error();
      });
      return hit || net;
    })
  );
});
