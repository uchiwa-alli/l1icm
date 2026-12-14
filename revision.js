/* Espace Réviser : flashcards, fiches, examens blancs, suivi, dates d'examen, minuteur, aide IA. Tout est gratuit et hors ligne. */
(function () {
  "use strict";
  var M = typeof ACADEMIE !== "undefined" ? ACADEMIE.matieres : [], JOUR = 864e5, ecran = null, horloge = null;
  function u() { try { return JSON.parse(localStorage.getItem("l1_offline")).n; } catch (e) { return 0; } }
  function lire(k, d) { try { return JSON.parse(localStorage.getItem("l1rev_" + k + "_" + u())) || d; } catch (e) { return d; } }
  function ecrire(k, v) { try { localStorage.setItem("l1rev_" + k + "_" + u(), JSON.stringify(v)); } catch (e) {} }
  function el(t, txt, f, cls) { var n = document.createElement(t); if (txt != null) n.textContent = txt; if (f) n.onclick = f; if (cls) n.className = cls; if (t === "button") n.type = "button"; return n; }
  function btn(t, f, cls) { return el("button", t, f, cls); }
  function mel(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function chapitres() { var L = []; M.forEach(function (m) { m.chapitres.forEach(function (c) { L.push({ m: m.nom.split(" · ")[0], c: c }); }); }); return L; }
  function cartes(filtre) { var L = []; chapitres().forEach(function (x) { if (!filtre || x.m === filtre || x.c.id === filtre) x.c.qs.forEach(function (q, i) { L.push({ id: x.c.id + "#" + i, cid: x.c.id, q: q }); }); }); return L; }
  function noter(c, bon) {
    var s = lire("stats", {}), x = s[c.cid] || [0, 0]; x[0] += bon ? 1 : 0; x[1]++; s[c.cid] = x; ecrire("stats", s);
    var b = lire("boites", {}), n = bon ? Math.min(((b[c.id] || [0])[0]) + 1, 4) : 0; b[c.id] = [n, Date.now() + [0, 1, 3, 7, 16][n] * JOUR]; ecrire("boites", b);
  }
  function stop() { clearInterval(horloge); horloge = null; }
  function fermer() { stop(); if (ecran) { ecran.remove(); ecran = null; } }
  function page(titre, retour) {
    stop(); if (!ecran) { ecran = el("div", null, null, "nv"); document.body.appendChild(ecran); }
    var z = el("div"); ecran.textContent = ""; ecran.appendChild(z); ecran.scrollTop = 0;
    z.append(btn(retour ? "← Retour" : "← Fermer", retour || fermer), el("h2", titre)); return z;
  }
  function select(z) { var s = el("select"); s.appendChild(new Option("Toutes les matières", "")); M.forEach(function (m) { var n = m.nom.split(" · ")[0]; s.appendChild(new Option(n, n)); }); z.appendChild(s); return s; }
  function ligne(t, f) { return btn(t, f, "n"); }

  function menu() {
    var z = page("🎓 On révise ?"), b = lire("boites", {}), dus = cartes().filter(function (c) { return b[c.id] && b[c.id][1] <= Date.now(); }).length;
    z.append(ligne("🧠 Révision intelligente (" + dus + " à revoir)", function () { var k = lire("boites", {}), now = Date.now(); var d = cartes().filter(function (c) { return !k[c.id] || k[c.id][1] <= now; }); d.sort(function (a, c) { return (k[c.id] ? 1 : 0) - (k[a.id] ? 1 : 0); }); flash(d.slice(0, 15), 0); }),
      ligne("🃏 Flashcards par matière", choixFlash), ligne("📄 Fiches résumées", fiches), ligne("📝 Examen blanc", examen), ligne("📊 Ma progression", progres), ligne("🗓️ Mes dates d’examen", dates), ligne("⏱️ Minuteur de concentration", minuteur));
  }
  function choixFlash() { var z = page("🃏 Flashcards", menu), s = select(z); z.appendChild(btn("Commencer", function () { flash(mel(cartes(s.value)).slice(0, 20), 0); })); }
  function flash(L, i) {
    var z = page("Carte " + Math.min(i + 1, L.length) + "/" + L.length, menu), c = L[i];
    if (!c) { z.appendChild(el("p", "🎉 Fini ! Va manger, tu l’as mérité. À demain !")); return; }
    var rep = el("div"), voir = btn("Voir la réponse", function () {
      voir.remove(); rep.append(el("p", "✅ " + c.q.o[c.q.a]), el("p", c.q.e || ""), btn("😅 Je savais pas", function () { noter(c, false); flash(L, i + 1); }), btn("😎 Facile", function () { noter(c, true); flash(L, i + 1); }));
    });
    z.append(el("h3", c.q.q), voir, rep);
  }
  function fiches() { var z = page("📄 Fiches résumées", menu); chapitres().forEach(function (x) { z.appendChild(ligne(x.m + " · " + x.c.titre, function () { fiche(x); })); }); }
  function fiche(x) {
    var z = page(x.c.titre, fiches), texte = x.c.qs.map(function (q) { return "• " + q.q + " → " + q.o[q.a] + (q.e ? " (" + q.e + ")" : ""); });
    if (x.c.fichier) { var a = el("a", "📖 Ouvrir le cours complet"); a.href = x.c.fichier; a.target = "_blank"; z.appendChild(a); }
    texte.forEach(function (t) { z.appendChild(el("p", t)); });
    function ia(label, demande) {
      var b = btn(label, function () {
        var p = demande + " Matière : " + x.m + ". Chapitre : " + x.c.titre + ". Base-toi sur ces points :\n" + texte.join("\n");
        if (navigator.share) navigator.share({ text: p }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(p).then(function () { b.textContent = "✅ Copié : colle-le dans ton appli d’IA"; });
      }); z.appendChild(b);
    }
    z.appendChild(el("h3", "🤖 Aide IA (internet et appli d’IA nécessaires)"));
    ia("Explique-moi simplement", "Explique-moi ce chapitre simplement, avec des exemples.");
    ia("Résume", "Fais-moi un résumé court à mémoriser.");
    ia("Questions probables", "Propose 10 questions d’examen possibles, puis leurs corrigés.");
  }
  function examen() {
    var z = page("📝 Examen blanc", menu), s = select(z);
    z.append(el("p", "Comme le vrai, mais sans le stress : 20 questions max, 1 min chacune. On ne triche pas hein 👀"), btn("Démarrer", function () {
      var L = mel(cartes(s.value)).slice(0, 20); if (L.length) epreuve(L);
    }));
  }
  function epreuve(L) {
    var z = page("📝 Examen en cours", menu), t = el("h3"), rep = {}, fin = Date.now() + L.length * 6e4;
    z.appendChild(t);
    L.forEach(function (c, i) {
      z.appendChild(el("p", (i + 1) + ". " + c.q.q));
      mel(c.q.o.map(function (_, k) { return k; })).forEach(function (k) { var b = ligne(c.q.o[k], function () { rep[i] = k; Array.from(g.children).forEach(function (x) { x.textContent = x.textContent.replace("🔵 ", ""); }); b.textContent = "🔵 " + b.textContent; }); if (!z.lastChild.dataset.g) { var d = el("div"); d.dataset.g = 1; z.appendChild(d); } var g = z.lastChild; g.appendChild(b); b.onclick = function () { rep[i] = k; Array.from(g.children).forEach(function (x) { x.textContent = x.textContent.replace("🔵 ", ""); }); b.textContent = "🔵 " + b.textContent; }; });
    });
    function corriger() {
      var ok = 0, faux = [];
      L.forEach(function (c, i) { var bon = rep[i] === c.q.a; noter(c, bon); if (bon) ok++; else faux.push(c); });
      var r = page("Note : " + Math.round(ok / L.length * 200) / 10 + " / 20", menu);
      faux.forEach(function (c) { r.append(el("h3", c.q.q), el("p", "✅ " + c.q.o[c.q.a]), el("p", c.q.e || "")); });
    }
    z.appendChild(btn("Terminer et corriger", corriger));
    function tic() { var s = Math.max(0, Math.round((fin - Date.now()) / 1000)); t.textContent = "⏳ " + Math.floor(s / 60) + " min " + (s % 60) + " s"; if (!s) corriger(); }
    tic(); horloge = setInterval(tic, 1000);
  }
  function progres() {
    var z = page("📊 Ma progression", menu), s = lire("stats", {});
    var L = chapitres().filter(function (x) { return s[x.c.id]; }).map(function (x) { return { x: x, p: Math.round(s[x.c.id][0] / s[x.c.id][1] * 100) }; }).sort(function (a, b) { return a.p - b.p; });
    if (!L.length) z.appendChild(el("p", "Fais quelques cartes d’abord, je ne suis pas devin 😄"));
    L.forEach(function (o) { z.appendChild(ligne((o.p < 50 ? "🔴 " : o.p < 75 ? "🟠 " : "🟢 ") + o.x.m + " · " + o.x.c.titre + " : " + o.p + " %", function () { fiche(o.x); })); });
  }
  function dates() {
    var z = page("🗓️ Mes examens", menu), L = lire("dates", []).sort(function (a, b) { return a.d < b.d ? -1 : 1; }), nom = el("input"), d = el("input");
    nom.placeholder = "Matière"; d.type = "date";
    z.append(nom, d, btn("Ajouter", function () { if (nom.value && d.value) { L.push({ n: nom.value, d: d.value }); ecrire("dates", L); dates(); } }));
    L.forEach(function (x, i) { var j = Math.ceil((new Date(x.d + "T00:00") - Date.now()) / JOUR); z.appendChild(ligne(x.n + " : " + (j > 0 ? "J-" + j : j === 0 ? "aujourd’hui" : "passé") + "  ✕", function () { L.splice(i, 1); ecrire("dates", L); dates(); })); });
  }
  function minuteur() {
    var z = page("⏱️ Concentration", menu), t = el("h2", "25:00");
    function lancer(min) { stop(); var fin = Date.now() + min * 6e4; horloge = setInterval(function () { var s = Math.max(0, Math.round((fin - Date.now()) / 1000)); t.textContent = s ? Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2) : "Terminé 🎉"; if (!s) { stop(); if (navigator.vibrate) navigator.vibrate(500); } }, 500); }
    z.append(t, btn("Travailler 25 min", function () { lancer(25); }), btn("Pause 5 min", function () { lancer(5); }), el("p", "Pose le téléphone (oui, Facebook aussi) et garde cet écran ouvert."));
  }
  var st = el("style", "#rbtn{position:fixed;right:14px;bottom:calc(148px + env(safe-area-inset-bottom,0px));width:54px;height:54px;border-radius:50%;border:0;background:#123B70;color:#fff;font-size:24px;z-index:40;box-shadow:0 6px 18px rgba(0,0,0,.3)}html.locked #rbtn{display:none}.nv button{margin:0 8px 8px 0}.nv .n{margin-right:0}");
  document.head.appendChild(st);
  var r = btn("🎓", menu); r.id = "rbtn"; r.setAttribute("aria-label", "Réviser"); document.body.appendChild(r);
  new MutationObserver(function () { if (document.documentElement.classList.contains("locked")) fermer(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
})();
