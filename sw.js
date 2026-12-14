/* Service worker · L1 · mode hors ligne · © 2026 Alli · ALLI.DEV */
var V = "v12", SHELL = "l1-shell-" + V, COURS = "l1-cours-v1";   /* COURS ne change jamais : offline.js y range les leçons PDF téléchargées */
var FILES = ["./", "noel.js?v=1", "nouveautes.js?v=4", "revision.js?v=2", "index.html", "ui.css?v=4", "manifest.json", "icon-192.png?v=3", "icon-512.png?v=3", "infos.js?v=3", "eleves.js", "quiz.js?v=2", "quiz-iob.js?v=1", "eleves-aes.js?v=1", "eleves-info.js?v=1", "edt-filieres.js?v=2", "filieres.js?v=2", "acces.js?v=2", "presentation.js?v=4", "academie.js?v=5", "firebase-config.js", "profs.js", "comptes.js?v=15", "pages-contenu.js?v=3", "social.js?v=10", "nouveautes.js?v=4", "offline.js?v=1"];
var CDN = ["https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth-compat.js", "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) {
    return Promise.all(FILES.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); })
      .concat(CDN.map(function (u) { return fetch(u, { mode: "no-cors" }).then(function (r) { return c.put(u, r); }).catch(function () {}); })));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== SHELL && k !== COURS; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function swr(req, name) {
  return caches.open(name).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (r) { if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;
    });
  });
}
/* Cherche dans le cache à l'identique, puis sans « ?v=… » (évite une page cassée hors ligne si le numéro de version a changé) */
function find(c, req) { return c.match(req).then(function (h) { return h || c.match(req, { ignoreSearch: true }); }); }
/* Réseau d'abord (les mises à jour arrivent tout de suite), cache en secours si hors ligne ou réseau trop lent. */
function netFirst(req) {
  return caches.open(SHELL).then(function (c) {
    return new Promise(function (ok) {
      var done = false, t = setTimeout(function () { find(c, req).then(function (h) { if (h && !done) { done = true; ok(h); } }); }, 4000);
      fetch(req, { cache: "no-cache" }).then(function (r) { if (r && r.ok) c.put(req, r.clone()); if (!done) { done = true; clearTimeout(t); ok(r); } })
        .catch(function () { clearTimeout(t); find(c, req).then(function (h) { if (!done) { done = true; ok(h || Response.error()); } }); });
    });
  });
}
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  /* Les leçons PDF : toujours servies depuis le cache en priorité (même quand c'est une navigation, ex. bouton « Lire ») */
  if (u.origin === location.origin && /\/cours\//.test(u.pathname)) { e.respondWith(caches.open(COURS).then(function (c) { return c.match(r, { ignoreSearch: true }).then(function (h) { return h || fetch(r); }); })); return; }
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(function (res) { var cp = res.clone(); caches.open(SHELL).then(function (c) { c.put("index.html", cp); }); return res; })
      .catch(function () { return caches.match("index.html").then(function (h) { return h || caches.match("./"); }); }));
    return;
  }
  if (u.origin === location.origin) {
    e.respondWith(netFirst(r)); return;
  }
  if (/(^|\.)gstatic\.com$|^fonts\.googleapis\.com$/.test(u.hostname)) e.respondWith(swr(r, SHELL));
});
