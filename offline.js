/* Mode hors ligne · bandeau + téléchargement des leçons · © 2026 Alli · ALLI.DEV */
(function () {
  var COURS = "l1-cours-v1", st = document.createElement("style");
  st.textContent = "#offbn{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 8px);z-index:3000;background:#123B70;color:#fff;padding:8px 14px;border-radius:99px;font:700 13px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3);white-space:nowrap}#offbn[hidden]{display:none}#offc{margin:10px 0 14px}#offc .pb2{height:8px;border-radius:9px;background:rgba(128,128,128,.25);overflow:hidden;margin-top:8px}#offc .pb2 i{display:block;height:100%;width:0;background:#2fbf9b;transition:width .3s}";
  document.head.appendChild(st);
  var bn = document.createElement("div"); bn.id = "offbn"; bn.textContent = "📴 Hors ligne · tes leçons téléchargées restent disponibles"; document.body.appendChild(bn);
  function net() { bn.hidden = navigator.onLine; }
  addEventListener("online", net); addEventListener("offline", net); net();
  function L() { return ((window.I && I.lecons) || (window.INFOS && INFOS.lecons) || []).filter(function (l) { return l.fichier; }); }
  var box = document.getElementById("lessons"); if (!box || !window.caches) return;
  var card = document.createElement("div"); card.className = "card"; card.id = "offc";
  card.innerHTML = '<b>📥 Disponible hors ligne</b><p class="sub" style="margin:4px 0 8px" id="offt"></p><button class="qgo" id="offb" style="width:100%">Télécharger les leçons</button><div class="pb2" hidden><i></i></div>';
  box.parentNode.insertBefore(card, box);
  var t = card.querySelector("#offt"), b = card.querySelector("#offb"), pb = card.querySelector(".pb2");
  function count() { return caches.open(COURS).then(function (c) { return Promise.all(L().map(function (l) { return c.match(l.fichier, { ignoreSearch: true }); })).then(function (r) { return r.filter(Boolean).length; }); }); }
  function show() { count().then(function (n) { var tot = L().length; t.textContent = n >= tot && tot ? "✅ Les " + tot + " leçons sont téléchargées : lis-les sans internet." : "Télécharge tes leçons une fois (Wi-Fi du campus ou petit forfait) pour les lire sans internet."; b.textContent = n >= tot && tot ? "Mettre à jour les leçons" : "Télécharger les leçons (" + (tot - n) + " PDF)"; }); }
  b.onclick = function () {
    if (!navigator.onLine) { t.textContent = "Connecte-toi à internet pour télécharger."; return; }
    var ls = L(), i = 0; b.disabled = true; pb.hidden = false;
    caches.open(COURS).then(function (c) {
      (function next() {
        if (i >= ls.length) { b.disabled = false; pb.hidden = true; show(); return; }
        t.textContent = "Téléchargement… " + (i + 1) + "/" + ls.length;
        fetch(ls[i].fichier, { cache: "reload" }).then(function (r) { if (r.ok) return c.put(ls[i].fichier, r); }).catch(function () {}).then(function () { i++; pb.firstChild.style.width = Math.round(i / ls.length * 100) + "%"; next(); });
      })();
    });
  };
  show();
})();
