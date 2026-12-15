/* Bloc-notes façon « Keep » par matière (100 % hors ligne) + fenêtre « Nouveautés ». */
(function () {
  "use strict";
  var VERSION = "2026-12-15";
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
  var COUL = ["", "rgba(244,67,54,.25)", "rgba(255,152,0,.28)", "rgba(255,214,0,.30)", "rgba(76,175,80,.26)", "rgba(0,188,212,.26)", "rgba(33,150,243,.26)", "rgba(156,39,176,.24)", "rgba(233,30,99,.24)"];
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var vue = { m: "", arch: false, q: "", info: "" };

  var css = el("style", { text: [
    "#nbtn{position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom,0px));width:54px;height:54px;border-radius:50%;border:0;background:#1877F2;color:#fff;font-size:24px;box-shadow:0 6px 18px rgba(0,0,0,.3);z-index:40}",
    "html.locked #nbtn{display:none}",
    ".nv{position:fixed;inset:0;z-index:60;background:var(--bg,#fff);color:var(--ink,inherit);overflow:auto;padding:calc(14px + env(safe-area-inset-top,0px)) 14px calc(96px + env(safe-area-inset-bottom,0px))}",
    ".nv>div{max-width:720px;margin:auto}.nv h2{margin:6px 0 12px}",
    ".nv input,.nv select,.nv textarea,.nv button,.nv summary{font:inherit;color:inherit}",
    ".nv input,.nv select,.nv textarea,.nv button{background:var(--surface,#fff);border:1px solid var(--line,#ccc);border-radius:12px;padding:10px 12px}",
    ".nv input,.nv select,.nv textarea{width:100%;box-sizing:border-box;margin-bottom:8px}",
    ".nv .r{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center}.nv .r>select{margin:0;flex:1;min-width:120px;width:auto}",
    ".nv .hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}.nv .hd h2{margin:0;flex:1}",
    ".nv .bar{display:flex;align-items:center;gap:8px;box-sizing:border-box;padding:8px 8px 8px 14px;margin-bottom:10px;border-radius:14px;background:var(--surface,#fff);border:1px solid var(--line,#ccc);box-shadow:0 1px 4px rgba(0,0,0,.12);cursor:pointer}.nv .bar span{flex:1;opacity:.6}",
    ".nv .chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:6px;-webkit-overflow-scrolling:touch}",
    ".nv .chip{white-space:nowrap;border-radius:99px;padding:6px 12px;flex:none}",
    ".nv .on{background:#1877F2;color:#fff;border-color:#1877F2}",
    ".nv .ic{padding:8px 11px;min-width:42px}",
    ".nv h3{margin:12px 0 6px;font-size:.8rem;opacity:.65;text-transform:uppercase;letter-spacing:.05em}",
    ".nk-grid{column-count:2;column-gap:10px}@media(min-width:640px){.nk-grid{column-count:3}}",
    ".nk{break-inside:avoid;margin-bottom:10px;border:1px solid var(--line,#ccc);border-radius:14px;padding:12px;background:var(--surface,#fff);cursor:pointer;position:relative;word-break:break-word}",
    ".nk b{display:block;padding-right:26px;margin-bottom:4px}",
    ".nk .pv{white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow:hidden;opacity:.85;font-size:.92rem}",
    ".nk .it{font-size:.92rem;opacity:.85}.nk .it.d{text-decoration:line-through;opacity:.5}",
    ".nv .nk .pn{position:absolute;top:4px;right:4px;border:0;background:transparent;padding:4px 6px;font-size:1rem;opacity:.3}.nv .nk .pn.p1{opacity:1}",
    ".nk .tg{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}.nk .tg small{border-radius:99px;padding:2px 8px;background:rgba(127,127,127,.2);font-size:.72rem}",
    ".nv .fab{position:fixed;right:18px;bottom:calc(20px + env(safe-area-inset-bottom,0px));width:58px;height:58px;border-radius:50%;border:0;background:#1877F2;color:#fff;font-size:30px;line-height:1;padding:0;box-shadow:0 6px 18px rgba(0,0,0,.3)}",
    ".nv .tt{border:0;background:transparent;font-size:1.3rem;font-weight:700;padding:8px 2px;margin-bottom:0}",
    ".nv .tx{border:0;background:transparent;resize:none;padding:8px 2px;min-height:42vh;line-height:1.55;font-size:1.02rem;overflow:hidden}",
    ".nv .li{display:flex;align-items:center;gap:6px;margin-bottom:2px}",
    ".nv .li input[type=checkbox]{width:24px;height:24px;margin:0;flex:none;padding:0}",
    ".nv .li input[type=text]{border:0;background:transparent;margin:0;flex:1;padding:8px 4px}",
    ".nv .li.done input[type=text]{text-decoration:line-through;opacity:.5}",
    ".nv .li .ic{border:0;background:transparent;opacity:.5;min-width:0;padding:6px 8px}",
    ".nv .pal{display:none;gap:8px;flex-wrap:wrap;margin-bottom:10px}.nv .pal.show{display:flex}.nv .pal button{width:34px;height:34px;border-radius:50%;padding:0}",
    ".nv .et{font-size:.8rem;opacity:.65;margin:10px 0 0}",
    ".nv details{margin-top:18px}.nv summary{cursor:pointer;opacity:.75;padding:6px 0}",
    ".nv .barre{position:sticky;top:0;z-index:2;display:flex;gap:6px;overflow-x:auto;padding:8px 0;background:var(--bg,#fff)}.nv .barre button,.nv .barre select{flex:0 0 auto;width:auto;margin:0;padding:8px 12px;white-space:nowrap}",
    ".page{min-height:42vh;background:var(--surface,#fff);border:1px solid var(--line,#ccc);border-radius:14px;padding:14px;outline:0;overflow-wrap:anywhere;line-height:1.55}.page:empty:before{content:attr(data-vide);opacity:.5}.page blockquote{margin:8px 0;padding:8px 12px;border-left:4px solid #1877F2;background:rgba(24,119,242,.1)}.page hr{border:0;border-top:2px solid var(--line,#ccc)}"
  ].join("") });
  document.head.appendChild(css);

  var ecran = null;
  function ouvrir() { if (!ecran) { ecran = el("div", { "class": "nv" }, [el("div")]); document.body.appendChild(ecran); } return ecran.firstChild; }
  function fermer() { if (ecran) { ecran.remove(); ecran = null; } }
  function bouton(t, f, cls) { return el("button", { type: "button", text: t, onclick: f, "class": cls || "" }); }
  function choix(liste, val, vide) { var s = el("select", {}, liste.map(function (v) { return el("option", { value: v, text: v || vide }); })); s.value = val; return s; }

  function texteDe(n) { return n.l ? n.l.map(function (i) { return (i.d ? "☑ " : "☐ ") + i.t; }).join("\n") : (n.texte || ""); }
  function mots(n) { var t = ((n.titre || "") + " " + texteDe(n)).trim(); return t ? t.split(/\s+/).length : 0; }
  function fond(c, base) { var k = COUL[c || 0]; return k ? "linear-gradient(" + k + "," + k + ")," + base : ""; }
  function stocker(n) { var L = lire(cle(), []).filter(function (x) { return x.id !== n.id; }); L.push(n); return ecrire(cle(), L); }
  function telecharger(txt, nom, type) {
    var u = URL.createObjectURL(new Blob([txt], { type: type + ";charset=utf-8" })), a = el("a", { href: u, download: nom });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }
  function nouvelle(modeListe) {
    editer({ id: Date.now(), m: vue.m || "Autre", titre: "", tag: "", texte: "", l: modeListe ? [{ t: "", d: false }] : null, c: 0, p: false, a: false, maj: Date.now() });
  }

  function carte(n) {
    var f = fond(n.c, "var(--surface,#fff)");
    var c = el("div", { "class": "nk", role: "button", tabindex: "0", onclick: function () { editer(n); }, onkeydown: function (e) { if (e.key === "Enter") editer(n); } });
    if (f) c.setAttribute("style", "background:" + f);
    c.appendChild(el("button", { type: "button", "class": "pn" + (n.p ? " p1" : ""), "aria-label": n.p ? "Désépingler" : "Épingler", text: "📌", onclick: function (e) { e.stopPropagation(); n.p = !n.p; stocker(n); liste(); } }));
    if (n.titre) c.appendChild(el("b", { text: n.titre }));
    if (n.l) {
      n.l.slice(0, 5).forEach(function (i) { c.appendChild(el("div", { "class": "it" + (i.d ? " d" : ""), text: (i.d ? "☑ " : "☐ ") + i.t })); });
      if (n.l.length > 5) c.appendChild(el("div", { "class": "it", text: "+ " + (n.l.length - 5) + " autres…" }));
    } else if (n.texte) c.appendChild(el("div", { "class": "pv", text: n.texte }));
    var tg = el("div", { "class": "tg" }, [el("small", { text: n.m })]);
    if (n.tag) tg.appendChild(el("small", { text: n.tag }));
    if (n.l) tg.appendChild(el("small", { text: n.l.filter(function (i) { return i.d; }).length + "/" + n.l.length }));
    c.appendChild(tg);
    return c;
  }
  function grille(L) { return el("div", { "class": "nk-grid" }, L.map(carte)); }
  function chip(t, actif, f) { return bouton(t, f, "chip" + (actif ? " on" : "")); }

  var OK = /^(H1|H2|H3|P|DIV|BR|B|STRONG|I|EM|U|S|STRIKE|UL|OL|LI|HR|SPAN|FONT|BLOCKQUOTE)$/;
  function propre(html) {
    var doc = new DOMParser().parseFromString(html || "", "text/html");
    Array.from(doc.body.querySelectorAll("*")).forEach(function (x) {
      if (/^(SCRIPT|STYLE|IFRAME|OBJECT)$/.test(x.tagName)) return x.remove();
      if (!OK.test(x.tagName)) return x.replaceWith.apply(x, Array.from(x.childNodes));
      Array.from(x.attributes).forEach(function (a) { if (!/^(style|color|face|size)$/.test(a.name) || /url\(|expression/i.test(a.value)) x.removeAttribute(a.name); });
    });
    return doc.body.innerHTML;
  }
  function enHtml(n) { if (n.html != null) return propre(n.html); var d = document.createElement("div"); d.textContent = n.texte || ""; return d.innerHTML.replace(/\n/g, "<br>"); }
  function exemples() {
    var k = cle() + "_exemples"; if (lire(k, 0)) return;
    var im = NOMS.indexOf("IM") > -1 ? "IM" : NOMS[0];
    var A = { id: 1, m: im, tag: "Important", titre: "Exemple de leçon : les couleurs RVB", maj: Date.now(), html:
      '<h1 style="text-align:center"><font color="#1d4ed8">Les couleurs RVB</font></h1><p><i>La couleur sur les écrans</i></p><hr><h2><font color="#b91c1c">1. Le principe</font></h2><p>Un écran mélange trois lumières : <b><font color="#dc2626">Rouge</font></b>, <b><font color="#16a34a">Vert</font></b> et <b><font color="#2563eb">Bleu</font></b>. C’est la <span style="background-color:#fde68a">synthèse additive</span>.</p><h2><font color="#b91c1c">2. Les mélanges</font></h2><ul><li>Rouge + Vert = <b>Jaune</b></li><li>Vert + Bleu = <b>Cyan</b></li><li>Rouge + Bleu = <b>Magenta</b></li><li>Les trois au maximum = <b>Blanc</b></li></ul><h2><font color="#b91c1c">3. À retenir</font></h2><blockquote>Chaque couleur va de 0 à 255, soit <u>environ 16 millions</u> de couleurs.</blockquote><p>Pour l’impression, on utilise le <b>CMJN</b>.</p>' };
    var B = { id: 2, m: "Autre", tag: "Devoir", titre: "Exemple de note : ma semaine", maj: Date.now() - 1, html:
      '<h2><font face="cursive" color="#7c3aed">Ma semaine ✨</font></h2><ol><li><span style="background-color:#fde68a">Réviser le quiz</span></li><li><s>Télécharger les leçons</s> ✅</li><li>Poser ma question au prof</li></ol><hr><p><font color="#16a34a"><b>Astuce :</b></font> sélectionne un mot, puis change sa couleur ou surligne-le.</p>' };
    var L = lire(cle(), []); [A, B].forEach(function (n) { n.texte = new DOMParser().parseFromString(n.html.replace(/</g, " <"), "text/html").body.textContent; L.push(n); });
    if (ecrire(cle(), L)) ecrire(k, 1);
  }
  function liste() {
    exemples();
    var z = ouvrir(), tout = lire(cle(), []), res = el("div");
    var rech = el("input", { type: "search", placeholder: "🔎 Rechercher dans mes notes", value: vue.q });
    ecran.style.background = "";
    function maj() {
      vue.q = rech.value; res.textContent = "";
      var t = rech.value.toLowerCase();
      var L = tout.filter(function (n) {
        if (!!n.a !== vue.arch) return false;
        if (vue.m && n.m !== vue.m) return false;
        return ((n.titre || "") + " " + texteDe(n) + " " + (n.tag || "") + " " + n.m).toLowerCase().indexOf(t) > -1;
      }).sort(function (a, b) { return b.maj - a.maj; });
      var ep = L.filter(function (n) { return n.p; }), au = L.filter(function (n) { return !n.p; });
      if (ep.length) { res.appendChild(el("h3", { text: "📌 Épinglées" })); res.appendChild(grille(ep)); if (au.length) res.appendChild(el("h3", { text: "Autres" })); }
      if (au.length) res.appendChild(grille(au));
      if (!L.length) res.appendChild(el("p", { text: vue.arch ? "Aucune note archivée." : "Rien ici… Note au moins un truc avant que le prof efface le tableau 😅" }));
    }
    rech.oninput = maj;
    var puces = [chip("Toutes", !vue.m && !vue.arch, function () { vue.m = ""; vue.arch = false; liste(); })];
    NOMS.forEach(function (nom) { puces.push(chip(nom, vue.m === nom && !vue.arch, function () { vue.m = nom; vue.arch = false; liste(); })); });
    puces.push(chip("📦 Archives", vue.arch, function () { vue.m = ""; vue.arch = true; liste(); }));
    var fichier = el("input", { type: "file", accept: ".json,application/json", onchange: function () { if (fichier.files[0]) importer(fichier.files[0]); } });
    var barre = el("div", { "class": "bar", role: "button", tabindex: "0", onclick: function () { nouvelle(false); }, onkeydown: function (e) { if (e.key === "Enter") nouvelle(false); } },
      [el("span", { text: "Prendre une note…" }), bouton("☑️", function (e) { e.stopPropagation(); nouvelle(true); }, "ic")]);
    var sauv = el("details", {}, [
      el("summary", { text: "💾 Sauvegarde et restauration" }),
      el("p", { text: "Tes notes restent sur ce téléphone. Fais une sauvegarde de temps en temps, surtout avant de vider les données du navigateur." }),
      el("div", { "class": "r" }, [bouton("⬇️ Sauvegarde (.json)", exporterJson), bouton("📄 Version texte", exporter), bouton("📘 Version Word", exporterWord)]),
      el("p", { text: "Restaurer une sauvegarde :" }), fichier]);
    z.textContent = "";
    z.append(el("div", { "class": "hd" }, [el("h2", { text: "📝 Mes notes" }), bouton("✕ Fermer", fermer)]));
    if (vue.info) { z.append(el("p", { text: vue.info })); vue.info = ""; }
    z.append(barre, rech, el("div", { "class": "chips" }, puces), res, sauv, bouton("＋", function () { nouvelle(false); }, "fab"));
    maj();
  }

  function editer(n) {
    var z = ouvrir(), etat = el("p", { "class": "et", text: "Enregistrement automatique sur ce téléphone." });
    var m = choix(NOMS, n.m, ""), tag = choix(TAGS, n.tag, "Sans étiquette");
    var titre = el("input", { "class": "tt", placeholder: "Titre", value: n.titre || "", list: "nchap" });
    var chap = el("datalist", { id: "nchap" }), zone = el("div");
    var texte = el("div", { "class": "page", contenteditable: "true", "data-vide": "Écris ta note ou ta leçon…" });
    var barre2 = el("div", { "class": "barre" }), sel = null;
    var pal = el("div", { "class": "pal" });
    texte.innerHTML = enHtml(n);
    function chapitres() { chap.textContent = ""; matieres.forEach(function (x, i) { if (NOMS[i] === m.value) x.chapitres.forEach(function (c) { chap.appendChild(el("option", { value: c.titre })); }); }); }
    function teinte() { ecran.style.background = fond(n.c, "var(--bg,#fff)"); }
    function lireTexte() { n.html = propre(texte.innerHTML); n.texte = texte.innerText.trim(); }
    function sauver() {
      n.m = m.value; n.tag = tag.value; n.titre = titre.value; if (!n.l) lireTexte(); n.maj = Date.now();
      var vide = !n.titre && (n.l ? !n.l.some(function (i) { return i.t; }) : !n.texte);
      var L = lire(cle(), []).filter(function (x) { return x.id !== n.id; });
      if (!vide) L.push(n);
      etat.textContent = ecrire(cle(), L) ? (vide ? "Enregistrement automatique sur ce téléphone." : "✅ Enregistré · " + mots(n) + " mot" + (mots(n) > 1 ? "s" : "")) : "⚠️ Impossible d’enregistrer : mémoire pleine ou bloquée.";
    }
    function ligne(it, focus) {
      var cb = el("input", { type: "checkbox", "aria-label": "Fait" }), t = el("input", { type: "text", placeholder: "Élément", value: it.t });
      var r = el("div", { "class": "li" + (it.d ? " done" : "") }, [cb, t, bouton("✕", function () { n.l.splice(n.l.indexOf(it), 1); sauver(); rendre(); }, "ic")]);
      cb.checked = !!it.d;
      cb.onchange = function () { it.d = cb.checked; r.className = "li" + (it.d ? " done" : ""); sauver(); };
      t.oninput = function () { it.t = t.value; sauver(); };
      t.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); var neu = { t: "", d: false }; n.l.splice(n.l.indexOf(it) + 1, 0, neu); rendre(neu); } };
      if (focus === it) setTimeout(function () { t.focus(); }, 0);
      return r;
    }
    function rendre(focus) {
      zone.textContent = ""; barre2.style.display = n.l ? "none" : "";
      if (n.l) {
        n.l.forEach(function (it) { zone.appendChild(ligne(it, focus)); });
        zone.appendChild(bouton("＋ Élément", function () { var neu = { t: "", d: false }; n.l.push(neu); rendre(neu); }));
      } else zone.appendChild(texte);
    }
    var avert = false;
    function basculer() {
      if (n.l) { n.texte = n.l.map(function (i) { return i.t; }).join("\n"); n.l = null; n.html = null; texte.innerHTML = enHtml(n); }
      else {
        if (texte.querySelector("h1,h2,h3,b,i,u,font,span,hr,blockquote") && !avert) { avert = true; etat.textContent = "⚠️ Passer en liste enlève le style. Touche encore pour confirmer."; return; }
        lireTexte(); n.html = null;
        n.l = n.texte.split("\n").filter(function (s) { return s.trim(); }).map(function (s) { return { t: s.replace(/^\s*[-•*☐☑✔]\s*/, ""), d: false }; });
        if (!n.l.length) n.l.push({ t: "", d: false });
      }
      bMode.textContent = n.l ? "📝" : "☑️"; bMode.setAttribute("aria-label", n.l ? "Passer en texte" : "Passer en liste");
      sauver(); rendre();
    }
    function ajouterDicte(phrase) {
      if (n.l) { n.l.push({ t: phrase, d: false }); sauver(); rendre(); }
      else { texte.appendChild(document.createTextNode(" " + phrase)); sauver(); }
    }
    function dicter() {
      var r = new SR(); r.lang = "fr-FR"; r.interimResults = false;
      r.onresult = function (e) { ajouterDicte(e.results[0][0].transcript); };
      r.onend = r.onerror = function () { bMic.textContent = "🎤"; };
      bMic.textContent = "🔴"; try { r.start(); } catch (e) { bMic.textContent = "🎤"; }
    }
    function partager() {
      var txt = (n.titre || "Ma note") + "\n\n" + texteDe(n);
      if (navigator.share) navigator.share({ title: n.titre || "Ma note", text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { etat.textContent = "📋 Note copiée"; });
      else etat.textContent = "Partage impossible sur cet appareil.";
    }

    var bPin = bouton("📌", function () { n.p = !n.p; bPin.className = "ic" + (n.p ? " on" : ""); sauver(); }, "ic" + (n.p ? " on" : ""));
    var bMode = bouton(n.l ? "📝" : "☑️", basculer, "ic");
    var bMic = SR ? bouton("🎤", dicter, "ic") : null;
    var bArch = bouton("📦", function () { n.a = !n.a; sauver(); liste(); }, "ic" + (n.a ? " on" : ""));
    var sur = false, suppr = bouton("🗑️", function () {
      if (!sur) { sur = true; suppr.textContent = "Confirmer ?"; return; }
      ecrire(cle(), lire(cle(), []).filter(function (x) { return x.id !== n.id; })); liste();
    }, "ic");
    var bCoul = bouton("🎨", function () { pal.classList.toggle("show"); }, "ic"), bRetour = bouton("←", function () { liste(); }, "ic"), bPart = bouton("📤", partager, "ic");
    [[bPin, "Épingler"], [bMode, n.l ? "Passer en texte" : "Passer en liste"], [bArch, n.a ? "Désarchiver" : "Archiver"], [suppr, "Supprimer"], [bCoul, "Couleur"], [bRetour, "Retour"], [bPart, "Partager"]].forEach(function (p) { p[0].setAttribute("aria-label", p[1]); });
    if (bMic) bMic.setAttribute("aria-label", "Dicter");

    COUL.forEach(function (k, i) {
      var b = el("button", { type: "button", "aria-label": "Couleur " + i, text: i ? "" : "∅", onclick: function () { n.c = i; teinte(); sauver(); } });
      if (k) b.setAttribute("style", "background:linear-gradient(" + k + "," + k + "),var(--surface,#fff)");
      pal.appendChild(b);
    });
    titre.oninput = sauver; tag.onchange = sauver;
    function memoriser() { var s = getSelection(); if (s.rangeCount && texte.contains(s.anchorNode)) sel = s.getRangeAt(0).cloneRange(); }
    function faire(cmd, val) {
      texte.focus(); if (sel) { var s = getSelection(); s.removeAllRanges(); s.addRange(sel); }
      document.execCommand("styleWithCSS", false, cmd === "hiliteColor"); document.execCommand(cmd, false, val); memoriser(); sauver();
    }
    function outil(t, nom, cmd, val) { var b = bouton(t, function () { faire(cmd, val); }); b.title = nom; b.setAttribute("aria-label", nom); b.onpointerdown = b.onmousedown = function (e) { e.preventDefault(); }; barre2.appendChild(b); }
    function menu(nom, options, cmd) {
      var s = el("select", { "aria-label": nom }, [el("option", { value: "", text: nom })].concat(options.map(function (o) { return el("option", { value: o[1], text: o[0] }); })));
      s.onchange = function () { if (s.value) faire(cmd, s.value); s.value = ""; }; barre2.appendChild(s);
    }
    menu("Style", [["Grand titre", "H1"], ["Titre", "H2"], ["Sous-titre", "H3"], ["Texte normal", "P"], ["Encadré", "BLOCKQUOTE"]], "formatBlock");
    menu("Police", [["Simple", "sans-serif"], ["Livre", "serif"], ["Manuscrite", "cursive"], ["Machine", "monospace"]], "fontName");
    menu("Taille", [["Petite", "2"], ["Normale", "3"], ["Grande", "5"], ["Très grande", "6"]], "fontSize");
    menu("🎨 Couleur", [["Noir / auto", "#64748b"], ["Rouge", "#dc2626"], ["Bleu", "#2563eb"], ["Vert", "#16a34a"], ["Violet", "#7c3aed"], ["Orange", "#ea580c"]], "foreColor");
    menu("🖍️ Surligner", [["Jaune", "#fde68a"], ["Vert", "#bbf7d0"], ["Rose", "#fbcfe8"], ["Enlever", "transparent"]], "hiliteColor");
    outil("G", "Gras", "bold"); outil("I", "Italique", "italic"); outil("S̲", "Souligner", "underline"); outil("a̶", "Barrer", "strikeThrough");
    outil("• Liste", "Liste à puces", "insertUnorderedList"); outil("1. Liste", "Liste numérotée", "insertOrderedList");
    outil("➖ Ligne", "Insérer une ligne", "insertHorizontalRule"); outil("⬅", "Aligner à gauche", "justifyLeft"); outil("↔", "Centrer", "justifyCenter");
    outil("↩", "Annuler", "undo"); outil("↪", "Rétablir", "redo"); outil("✖ Style", "Effacer le style", "removeFormat");
    texte.oninput = function () { memoriser(); sauver(); }; texte.onkeyup = texte.onpointerup = memoriser;
    texte.onpaste = function (e) { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); };
    m.onchange = function () { chapitres(); sauver(); };
    chapitres(); teinte(); rendre();

    var barre = [bRetour, bPin, bCoul, bMode];
    if (bMic) barre.push(bMic);
    barre.push(bPart, bArch, suppr);
    z.textContent = "";
    z.append(el("div", { "class": "r" }, barre), pal, el("div", { "class": "r" }, [m, tag]), titre, chap, barre2, zone, etat);
  }

  function exporter() {
    var txt = lire(cle(), []).map(function (n) { return "[" + n.m + "] " + (n.titre || "Sans titre") + (n.tag ? " (" + n.tag + ")" : "") + "\n" + texteDe(n); }).join("\n\n----------\n\n");
    telecharger(txt, "mes-notes.txt", "text/plain");
  }
  function exporterWord() {
    var h = lire(cle(), []).map(function (n) { var t = document.createElement("h1"), c = document.createElement("div"); t.textContent = n.titre || "Sans titre"; if (n.l) c.innerText = texteDe(n); else c.innerHTML = enHtml(n); return t.outerHTML + c.innerHTML; }).join("<hr>");
    telecharger('<html><head><meta charset="utf-8"></head><body>' + h + "</body></html>", "mes-notes.doc", "application/msword");
  }
  function exporterJson() { telecharger(JSON.stringify({ v: 1, notes: lire(cle(), []) }), "sauvegarde-notes.json", "application/json"); }
  function importer(fichier) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result), arr = d.notes || d;
        if (!Array.isArray(arr)) throw new Error("format");
        var map = {}, ajout = 0;
        lire(cle(), []).forEach(function (x) { map[x.id] = x; });
        arr.forEach(function (x) { if (x && x.id && (x.titre || x.texte || x.l) && (!map[x.id] || map[x.id].maj < x.maj)) { map[x.id] = x; ajout++; } });
        ecrire(cle(), Object.keys(map).map(function (k) { return map[k]; }));
        vue.info = "✅ " + ajout + " note" + (ajout > 1 ? "s" : "") + " restaurée" + (ajout > 1 ? "s" : "") + ".";
      } catch (e) { vue.info = "⚠️ Ce fichier n’est pas une sauvegarde valide."; }
      liste();
    };
    r.readAsText(fichier);
  }

  function nouveautes() {
    var z = ouvrir();
    z.textContent = "";
    z.append(el("h2", { text: "🎉 Quoi de neuf les amis ?" }),
      el("p", { text: "📝 Nouveau : ton bloc-notes devient un petit Word ! Grands titres, polices, couleurs, surligneur, listes et lignes. Touche 📝 et ouvre les 2 exemples." }),
      el("p", { text: "📶 L’Académie marche hors ligne : tes points partent au classement dès que la connexion revient." }),
      el("p", { text: "🎓 Espace Réviser : flashcards, fiches, examens blancs, progression, dates d’examen, minuteur et aide IA." }),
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
