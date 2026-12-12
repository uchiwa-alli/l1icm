/* ============================================================
   L1 EMIT · mentions (ICM, AES, Informatique) · © 2026 Alli · ALLI.DEV
   Chaque élève a un identifiant unique : ICM = son N° (inchangé) · AES = 10000 + N° · Informatique = 20000 + N° (groupe B : +1000).
   Le N° affiché reste toujours celui de la liste officielle.
   Pour ajouter plus tard la liste AES groupe B : ajoute des lignes [n, "NOM", "B"] dans eleves-aes.js.
   ============================================================ */
(function () {
  if (typeof ROWS === "undefined" || typeof renderEdt !== "function") return;
  var ICM = ROWS.slice(), G1_0 = G1, MAXN_0 = MAXN, I0 = I;
  ICM.forEach(function (r) { r.fil = "icm"; r.dn = r.nums; });
  var FIL = {
    icm: { nom: "ICM", base: 0, g: ["Groupe 1", "Groupe 2"] },
    aes: { nom: "AES", base: 10000, g: ["Groupe A", "Groupe B"], data: window.ELEVES_AES || [] },
    info: { nom: "Informatique", base: 20000, g: ["Groupe A", "Groupe B"], data: window.ELEVES_INFO || [] }
  };
  function mk(fid) {
    var F = FIL[fid], out = [];
    F.data.forEach(function (e) {
      var gl = e[2], gid = F.base + (gl === "B" ? 1000 : 0) + e[0], l = out[out.length - 1];
      if (l && l.gl === gl && nkey(l.n) === nkey(e[1])) { l.nums.push(gid); l.dn.push(e[0]); }
      else out.push({ nums: [gid], dn: [e[0]], n: e[1], g: gl === "B" ? 2 : 1, gl: gl, fil: fid });
    });
    return out;
  }
  window.ROWS_ALL = ICM.concat(mk("aes"), mk("info"));
  window.FOPT = function () { return '<option value="icm">ICM</option><option value="aes">AES</option><option value="info">Informatique</option>'; };
  window.FILINFO = function (n) {
    n = +n; var b;
    if (n >= 20000) { b = n >= 21000; return { fil: "info", nom: "Informatique", n: n - (b ? 21000 : 20000), gl: b ? "B" : "A", g: b ? 2 : 1 }; }
    if (n >= 10000) { b = n >= 11000; return { fil: "aes", nom: "AES", n: n - (b ? 11000 : 10000), gl: b ? "B" : "A", g: b ? 2 : 1 }; }
    var g = n <= G1_0 ? 1 : 2; return { fil: "icm", nom: "ICM", n: n, gl: g, g: g };
  };
  window.FILLBL = function (n) {
    if (n >= 900 && n < 1000) return "N° " + n + " · Professeur";
    var f = FILINFO(n); return "N° " + f.n + " · " + (f.fil === "icm" ? "Groupe " + f.g : f.nom + " · Groupe " + f.gl);
  };
  window.FILFIND = function (fid, grp, n) {
    var A = window.ROWS_ALL;
    for (var i = 0; i < A.length; i++) if (A[i].fil === fid && (fid === "icm" || A[i].gl === grp) && A[i].dn.indexOf(n) > -1) return A[i];
    return null;
  };
  var GR = {};
  window.GHEAD = function (r) { var x = GR[r.g] || {}; return '<div class="gh"><b>' + (x.lab || "Groupe " + r.g) + "</b><span>" + (x.rng || "") + "</span></div>"; };
  window.FILCUR = "icm"; window.FILGRP = null;

  function setFil(fid, grp) {
    var F = FIL[fid], gk = fid === "icm" ? null : (grp || "A");
    window.FILCUR = fid; window.FILGRP = gk;
    var rows = window.ROWS_ALL.filter(function (r) { return r.fil === fid; });
    ROWS.length = 0; rows.forEach(function (r) { ROWS.push(r); });
    if (fid === "icm") { I = I0; G1 = G1_0; MAXN = MAXN_0; }
    else {
      var E = (window.EDT_FILIERES || {})[fid], gp = (E && E.groupes[gk]) || { edt: [], salle: "" };
      I = { salle: gp.salle || "à venir", annonces: I0.annonces, lecons: [], profils: I0.profils, fiches: I0.fiches, groupe1Max: 0, banniere: { texte: "" }, edt: gp.edt };
      MAXN = rows.length;
    }
    S = I.edt;
    S.forEach(function (s) { if (names.indexOf(s[3]) < 0) names.push(s[3]); });
    GR = {};
    [1, 2].forEach(function (k) {
      var L = rows.filter(function (r) { return r.g === k; }); if (!L.length) return;
      var a = L[0].dn[0], z = L[L.length - 1].dn[L[L.length - 1].dn.length - 1];
      GR[k] = { lab: F.g[k - 1], rng: "N° " + a + " à " + z };
    });
    var bt = document.querySelectorAll("#seg button");
    [1, 2].forEach(function (k) { var b = bt[k]; if (!b) return; b.hidden = !GR[k]; if (GR[k]) { b.firstChild.nodeValue = GR[k].lab; b.querySelector("small").textContent = GR[k].rng; } });
    $("sg0").textContent = fid === "icm" ? MAXN_0 + " numéros" : rows.length + " élèves";
    G = 0; bt.forEach(function (b, i) { b.classList.toggle("on", i === 0); });
    $("salle").textContent = (fid === "icm" ? "" : F.nom + " " + gk + " · ") + "salle " + I.salle;
    $("lessons").innerHTML = (I.lecons || []).map(function (l) {
      return '<div class="card"><div><b>' + esc(l.matiere) + "</b><span>" + esc(l.prof || "") + (l.titre ? " · " + esc(l.titre) : "") + '</span></div><div class="dls"><a class="dl" href="' + esc(l.fichier) + '" target="_blank" rel="noopener">📖 Lire</a><a class="dl alt" href="' + esc(l.fichier) + '" download>⬇ Télécharger</a></div></div>';
    }).join("") || '<p class="sub">Les leçons de cette mention arrivent bientôt.</p>';
    renderEdt(); nextCls(); pp(1);
  }
  window.setFil = setFil;

  /* barre admin : choisir la mention (et le groupe) à consulter */
  var bar = document.createElement("div"); bar.id = "filbar"; bar.hidden = true;
  bar.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 14px;font-size:13px;border-bottom:1px solid rgba(128,128,128,.3)";
  bar.innerHTML = '<span>🛡️ Mention</span><select id="film" aria-label="Mention">' + FOPT() + '</select><select id="filg" aria-label="Groupe" hidden><option value="A">Groupe A</option><option value="B">Groupe B</option></select>';
  var hd = document.querySelector("#app > header"); if (hd) hd.after(bar);
  var fm = bar.querySelector("#film"), fg = bar.querySelector("#filg"), ready = false;
  function apply() { fg.hidden = fm.value === "icm"; try { localStorage.setItem("l1emit_fil", fm.value + "|" + fg.value); } catch (e) {} setFil(fm.value, fg.value); }
  fm.onchange = apply; fg.onchange = apply;
  window.FILS_UI = {
    admin: function (on) {
      bar.hidden = !on; if (!on || ready) return; ready = true;
      try { var v = (localStorage.getItem("l1emit_fil") || "").split("|"); if (FIL[v[0]]) { fm.value = v[0]; fg.value = v[1] === "B" ? "B" : "A"; } } catch (e) {}
      apply();
    },
    student: function (n) {
      bar.hidden = true; if (+n >= 900 && +n < 1000) return;
      var f = FILINFO(n), g = f.fil === "icm" ? null : f.gl;
      if (window.FILCUR !== f.fil || window.FILGRP !== g) setFil(f.fil, g);
    }
  };
})();
