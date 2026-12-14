/* Bloc-notes par matière (100 % hors ligne) + fenêtre « Nouveautés ». */
(function () {
  "use strict";
  var VERSION = "2026-12-14d";
  function lire(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function cle() { var o = lire("l1_offline", null); return "l1icm_notes_" + (o ? o.n : 0); }
  function el(tag, attrs, enfants) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === "text") n.textContent = attrs[k]; else if (k.indexOf("on") === 0) n[k] = attrs[k]; else n.setAttribute(k, attrs[k]); });
    (enfants || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  var matieres = (typeof ACADEMIE !== "undefined" ? ACADEMIE.matieres : []);
  var NOMS = matieres.map(function (m) { return m.nom.split(" · ")[0]; }).concat("Autre");
  var TAGS = ["", "À réviser", "Important", "Devoir"];
  var css = el("style", { text:
    "#nbtn{position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom,0px));width:54px;height:54px;border-radius:50%;border:0;background:#1877F2;color:#fff;font-size:24px;box-shadow:0 6px 18px rgba(0,0,0,.3);z-index:40}" +
    "html.locked #nbtn{display:none}" +
    ".nv{position:fixed;inset:0;z-index:60;background:var(--bg,#fff);color:var(--ink,inherit);overflow:auto;padding:calc(14px + env(safe-area-inset-top,0px)) 14px calc(30px + env(safe-area-inset-bottom,0px))}" +
    ".nv>div{max-width:620px;margin:auto}.nv h2{margin:6px 0 12px}" +
    ".nv input,.nv select,.nv textarea,.nv button{font:inherit;color:inherit;background:var(--surface,#fff);border:1px solid var(--line,#ccc);border-radius:12px;padding:10px 12px}" +
    ".nv input,.nv select,.nv textarea{width:100%;box-sizing:border-box;margin-bottom:8px}.nv textarea{min-height:45vh}" +
    ".nv .r{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.nv .n{display:block;width:100%;text-align:left;margin-bottom:8px}.nv .n small{display:block;opacity:.65}" });
  document.head.appendChild(css);

  var ecran = null;
  function ouvrir() { if (!ecran) { ecran = el("div", { "class": "nv" }, [el("div")]); document.body.appendChild(ecran); } return ecran.firstChild; }
  function fermer() { if (ecran) { ecran.remove(); ecran = null; } }
  function bouton(t, f) { return el("button", { type: "button", text: t, onclick: f }); }
  function choix(liste, val, vide) { var s = el("select", {}, liste.map(function (v) { return el("option", { value: v, text: v || vide }); })); s.value = val; return s; }

  function liste(filtre, q) {
    var z = ouvrir(), notes = lire(cle(), []), res = el("div"), rech = el("input", { placeholder: "🔎 Rechercher", value: q || "" });
    var rub = choix([""].concat(NOMS), filtre || "", "Toutes les matières");
    function maj() {
      res.textContent = "";
      var t = rech.value.toLowerCase(), L = notes.filter(function (n) { return (!rub.value || n.m === rub.value) && (n.titre + " " + n.texte + " " + n.tag).toLowerCase().indexOf(t) > -1; }).sort(function (a, b) { return b.maj - a.maj; });
      L.forEach(function (n) { res.appendChild(el("button", { type: "button", "class": "n", onclick: function () { editer(n); } }, [el("b", { text: n.titre || "Sans titre" }), el("small", { text: n.m + (n.tag ? " · " + n.tag : "") })])); });
      if (!L.length) res.appendChild(el("p", { text: "Rien ici… Note au moins un truc avant que le prof efface le tableau 😅" }));
    }
    rech.oninput = rub.onchange = maj;
    z.textContent = "";
    z.append(el("h2", { text: "📝 Mon bloc-notes" }), el("div", { "class": "r" }, [bouton("← Fermer", fermer), bouton("＋ Nouvelle note", function () { editer({ id: Date.now(), m: rub.value || NOMS[0], titre: "", tag: "", texte: "", maj: Date.now() }); }), bouton("⬇️ Sauvegarder", exporter)]), rub, rech, res);
    maj();
  }
  function editer(n) {
    var z = ouvrir(), etat = el("p", { text: "Enregistrement automatique sur ce téléphone." });
    var m = choix(NOMS, n.m, ""), tag = choix(TAGS, n.tag, "Sans étiquette"), titre = el("input", { placeholder: "Titre de la leçon", value: n.titre, list: "nchap" }), texte = el("textarea", { placeholder: "Écris ta note…" });
    var chap = el("datalist", { id: "nchap" });
    function chapitres() { chap.textContent = ""; matieres.forEach(function (x, i) { if (NOMS[i] === m.value) x.chapitres.forEach(function (c) { chap.appendChild(el("option", { value: c.titre })); }); }); }
    texte.value = n.texte; chapitres();
    function sauver() {
      n.m = m.value; n.tag = tag.value; n.titre = titre.value; n.texte = texte.value; n.maj = Date.now();
      var L = lire(cle(), []).filter(function (x) { return x.id !== n.id; });
      if (n.titre || n.texte) L.push(n);
      etat.textContent = ecrire(cle(), L) ? "✅ Enregistré" : "⚠️ Impossible d’enregistrer : mémoire pleine ou bloquée.";
    }
    titre.oninput = texte.oninput = tag.onchange = sauver; m.onchange = function () { chapitres(); sauver(); };
    var sur = false, suppr = bouton("🗑️ Supprimer", function () {
      if (!sur) { sur = true; suppr.textContent = "Confirmer la suppression ?"; return; }
      ecrire(cle(), lire(cle(), []).filter(function (x) { return x.id !== n.id; })); liste();
    });
    z.textContent = "";
    z.append(el("div", { "class": "r" }, [bouton("← Mes notes", function () { liste(); }), suppr]), m, titre, chap, tag, texte, etat);
  }
  function exporter() {
    var txt = lire(cle(), []).map(function (n) { return "[" + n.m + "] " + n.titre + (n.tag ? " (" + n.tag + ")" : "") + "\n" + n.texte; }).join("\n\n----------\n\n");
    var u = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" })), a = el("a", { href: u, download: "mes-notes.txt" });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }

  function nouveautes() {
    var z = ouvrir();
    z.textContent = "";
    z.append(el("h2", { text: "🎉 Quoi de neuf les amis ?" }),
      el("p", { text: "📶 L’Académie marche hors ligne : tes points partent au classement dès que la connexion revient." }),
      el("p", { text: "📝 Nouveau bloc-notes par matière : touche le bouton 📝. Tes notes restent sur ton téléphone, pense à les sauvegarder." }),
      el("p", { text: "🎓 Nouvel espace Réviser : flashcards, fiches, examens blancs, progression, dates d’examen, minuteur et aide IA." }),
      el("p", { text: "👋 C’est Alli : si un truc coince, ou si tu veux juste discuter, viens me voir. Je serai content de faire ta connaissance !" }),
      bouton("Ok, j’ai compris 👌", function () { ecrire("l1icm_news", VERSION); fermer(); }));
  }

  document.body.appendChild(el("button", { id: "nbtn", type: "button", "aria-label": "Bloc-notes", text: "📝", onclick: function () { liste(); } }));
  var racine = document.documentElement;
  function verifier() {
    if (racine.classList.contains("locked")) { fermer(); return; }
    if (lire("l1icm_news", "") !== VERSION && !ecran) nouveautes();
  }
  new MutationObserver(verifier).observe(racine, { attributes: true, attributeFilter: ["class"] });
  verifier();
})();
