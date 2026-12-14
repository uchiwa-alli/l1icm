/* ============================================================
   L1 ICM · Module social (fil, stories, réactions, commentaires,
   notifications). Utilise le pont window.L1 exposé par comptes.js :
   aucune connexion n'est refaite ici, la sécurité reste celle de
   Firebase Auth + firestore.rules.
   ============================================================ */
(function () {
"use strict";
var $ = function (i) { return document.getElementById(i); };
var L = null, started = false, subs = [], LIM = 10, query = "";
var S = { posts: [], stories: [], notifs: [], bcast: [], seen: 0 };
var RX = { like: ["👍", "J’aime"], love: ["❤️", "J’adore"], haha: ["😂", "Haha"], wow: ["😮", "Wow"] };
var BGS = ["linear-gradient(135deg,#1877F2,#123B70)", "linear-gradient(135deg,#7C5CFF,#3B2A9E)", "linear-gradient(135deg,#0EA5A4,#0B5E77)", "linear-gradient(135deg,#F59E0B,#C2410C)", "linear-gradient(135deg,#EC4899,#9D174D)", "linear-gradient(135deg,#334155,#0F172A)"];
var JPEG = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;

function E(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function ms(ts) { return ts && ts.toMillis ? ts.toMillis() : 0; }
function F() { return firebase.firestore.FieldValue; }
function me() {
  var has = L.prof && L.prof.num != null;
  if (L.admin) return has ? { num: +L.prof.num, nom: L.prof.nom, adm: true } : { num: 0, nom: "Administration", adm: true };
  var n = +L.prof.num;
  return { num: n, nom: L.prof.nom, appel: S.appel || "", adm: ADMIN_NUMS.indexOf(n) > -1 };
}
var ADMIN_NUMS = [194]; /* compte élève de l’admin (RALAIARISOA Jems Alli Figaël) : même numéro que estChef() dans firestore.rules */
var DELEG = [55, 290, 10042, 10043, 10143, 20089, 20148, 21029]; /* mêmes numéros que dans firestore.rules (estDelegue) et index.html */
function role(num) { return num === 0 ? "Admin" : num >= 900 && num < 1000 ? "Prof" : ""; }
function tm(p) { return ms(p.creeLe) || Date.now(); }
function fmt(ts) {
  var m = ms(ts); if (!m) return "à l’instant";
  var d = new Date(m);
  return d.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + " · " + L.ago(ts);
}
function avatar(nom, num) {
  if (num === 0) return '<span class="sx-av adm">' + (nom === "Administration" ? "🛡️" : E(nom.split(" ")[0])) + "</span>";
  var d = L.pub[nom];
  return '<span class="sx-av">' + (d && d.photo && JPEG.test(d.photo) ? '<img alt="" loading="lazy" src="' + E(d.photo) + '">' : (window.av ? window.av(nom) : "")) + "</span>";
}
function withBadge(o) { var m = me(); if (m.adm) o.badge = "admin"; if (m.appel) o.appel = m.appel; return o; }
function fill(h, fs) { return h.replace(/class="sx-av[^"]*"/, 'style="display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:#123B70;color:#fff;font-size:' + (fs || 22) + 'px"'); }
function toast(t) { var e = document.createElement("div"); e.className = "sx-toast"; e.textContent = t; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }
function err(e) { return L && L.fr ? L.fr(e) : "Une erreur est survenue. Réessaie."; }
function lskey(k) { return "l1icm_" + k + "_" + (L.admin ? "admin" : L.prof.num); }
function pref(k) { try { return localStorage.getItem(lskey(k)) !== "0"; } catch (e) { return true; } }
function setPref(k, v) { try { localStorage.setItem(lskey(k), v ? "1" : "0"); } catch (e) {} }

/* ---- Feuilles ---- */
function sheet(html, onClose) {
  var ov = document.createElement("div"); ov.className = "sx-ov";
  ov.innerHTML = '<div class="sx-sh" role="dialog" aria-modal="true">' + html + "</div>";
  function close() { ov.remove(); if (onClose) onClose(); }
  ov.addEventListener("click", function (e) { if (e.target === ov || e.target.closest("[data-x]")) close(); });
  document.body.appendChild(ov);
  return { el: ov.firstChild, close: close };
}

/* ---- Photos : réduites en JPEG léger (même principe que les photos de profil) ---- */
function shrink(file, max) {
  return new Promise(function (ok, ko) {
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var r = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * r); c.height = Math.round(im.height * r);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      var q = 0.7, d = c.toDataURL("image/jpeg", q);
      while (d.length > 120000 && q > 0.3) { q -= 0.1; d = c.toDataURL("image/jpeg", q); }
      d.length <= 125000 ? ok(d) : ko();
    };
    im.onerror = function () { URL.revokeObjectURL(url); ko(); };
    im.src = url;
  });
}
function pickPhoto(cb, fail) {
  var i = document.createElement("input"); i.type = "file"; i.accept = "image/*";
  i.onchange = function () { if (i.files[0]) shrink(i.files[0], 960).then(cb).catch(function () { fail("Impossible de lire cette image. Essaie une photo JPG ou PNG."); }); };
  i.click();
}

/* ---- Texte : liens et vidéos YouTube ---- */
function ytId(t) { var m = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/.exec(t); return m ? m[1] : null; }
function rich(t) { return E(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'); }

/* ---- Écoute Firestore ---- */
function listen(q, fn) { subs.push(q.onSnapshot(fn, function (e) { console.warn("[L1]", e && e.code); })); }
function startAll() {
  var db = L.db, m = me();
  listen(db.collection("posts").orderBy("creeLe", "desc").limit(LIM), function (s) {
    S.posts = s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); drawFeed();
  });
  listen(db.collection("stories").where("expire", ">", firebase.firestore.Timestamp.now()), function (s) {
    S.stories = s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); drawStories();
  });
  listen(db.collection("notifs").where("pour", "==", m.num).limit(40), function (s) {
    S.notifs = s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }).sort(function (a, b) { return ms(b.creeLe) - ms(a.creeLe); }); badge();
  });
  if (L.admin && m.num !== 0) listen(db.collection("notifs").where("pour", "==", 0).limit(20), function (s) {
    S.n0 = s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); badge();
  });
  if (!L.admin && L.prof) db.doc("surnoms/" + L.prof.num).get().then(function (d) {
    if (d.exists && d.data().appel) { S.appel = d.data().appel; greet(); drawFeed(); }
  }).catch(function () {});
  /* annonces et nouveaux cours : consultés une fois (pas de notification push sans Cloud Functions) */
  S.seen = +(function () { try { return localStorage.getItem(lskey("seen")) || 0; } catch (e) { return 0; } })();
  Promise.all([
    db.collection("annonces").orderBy("creeLe", "desc").limit(5).get().catch(function () { return { docs: [] }; }),
    db.collection("lecons").orderBy("creeLe", "desc").limit(5).get().catch(function () { return { docs: [] }; })
  ]).then(function (r) {
    S.bcast = [];
    r[0].docs.forEach(function (d) { var o = d.data(); S.bcast.push({ ico: "📢", t: "Annonce : " + o.titre, at: o.creeLe }); });
    r[1].docs.forEach(function (d) { var o = d.data(); S.bcast.push({ ico: "📚", t: "Nouveau cours : " + o.titre + " (" + o.matiere + ")", at: o.creeLe }); });
    badge();
  });
}
function stopAll() { STACK.slice().forEach(function (c) { try { c(); } catch (e) {} }); STACK.length = 0; subs.forEach(function (u) { try { u(); } catch (e) {} }); subs = []; S.posts = []; S.stories = []; S.notifs = []; S.bcast = []; S.appel = ""; started = false; var r = $("sx-root"); if (r) r.remove(); }

/* ---- Interface de l'accueil ---- */
function mount() {
  var home = $("v-home"), hero = home.querySelector(".hhero");
  if (!$("sx-root")) {
    var root = document.createElement("div"); root.id = "sx-root";
    root.innerHTML = '<div class="sx-stories" id="sx-sto" aria-label="Stories"></div><div class="sx-comp" id="sx-comp"></div><div id="sx-tabs"></div><div id="sx-feed"><div class="sx-skel"></div><div class="sx-skel"></div></div>';
    (home.querySelector("#qhero") || home.querySelector(".qa") || hero).insertAdjacentElement("afterend", root);
  }
  /* message personnalisé */
  var m = me(); greet();
  $("sx-comp").innerHTML = avatar(m.nom, m.num) + '<button class="sx-fake" id="sx-new">Raconte, quoi de neuf ?</button>';
  $("sx-new").onclick = composer;
}
function greet() {
  var gr = $("gr"), m = me(); if (!gr) return;
  var pr = m.num === 0 ? "" : (m.appel || m.nom.split(/\s+/).filter(function (w) { return w !== w.toUpperCase(); })[0] || "");
  gr.textContent = (gr.textContent.split(",")[0] || "Bonjour") + (pr ? ", " + pr : "");
}
function bar() {
  var b = document.querySelector(".bar");
  if (!$("bell")) {
    var bell = document.createElement("button"); bell.id = "bell"; bell.setAttribute("aria-label", "Notifications");
    bell.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/></svg><i hidden>0</i>';
    bell.onclick = notifPanel; b.insertBefore(bell, $("acc"));
    var sb = document.createElement("button"); sb.id = "sbtn"; sb.setAttribute("aria-label", "Rechercher");
    sb.innerHTML = '<svg viewBox="0 0 24 24" style="width:22px;height:22px;stroke:var(--ink);fill:none;stroke-width:1.9;stroke-linecap:round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';
    sb.onclick = toggleSearch; b.insertBefore(sb, bell);
    var sp = document.createElement("div"); sp.id = "sx-sbar"; sp.hidden = true;
    sp.innerHTML = '<input type="search" id="sx-q" placeholder="Rechercher une publication, un cours…" aria-label="Rechercher"><button type="button" id="sx-sx" aria-label="Fermer la recherche">✕</button><small id="sx-sc"></small>';
    b.appendChild(sp);
    $("sx-q").oninput = function () { query = norm(this.value.trim()); shown = query ? 999 : 6; drawFeed(); if (query) $("sx-tabs").scrollIntoView({ behavior: "smooth", block: "start" }); };
    $("sx-sx").onclick = toggleSearch;
    $("th").onclick = null; $("th").onclick = toggleTheme;
  }
  var a = $("acc"), m = me(); a.innerHTML = fill(avatar(m.nom, m.num), 22); a.onclick = menu; a.setAttribute("aria-label", "Mon profil et réglages");
  var tabC = document.querySelector('#tabs [data-h="cls"]'); if (tabC && tabC.lastChild) tabC.lastChild.textContent = "Communauté";
  var tabP = document.querySelector('#tabs [data-h="compte"]'); if (tabP && tabP.lastChild) tabP.lastChild.textContent = "Profil";
}
function appelSheet() {
  var m = me(), words = m.nom.split(/\s+/).filter(Boolean);
  var order = words.filter(function (w) { return w !== w.toUpperCase(); }).concat(words.filter(function (w) { return w === w.toUpperCase(); }));
  var sel = (S.appel || "").split(" ").filter(function (w) { return w && words.indexOf(w) > -1; });
  var s = sheet('<h3>Comment t’appeler ? <button data-x aria-label="Fermer">✕</button></h3><p class="sx-msg" style="margin:0 0 6px">Touche tes prénoms dans l’ordre voulu. C’est ce que les autres verront sur tes publications et commentaires.</p><div class="sx-chips" id="sx-ap">' +
    order.map(function (w) { return '<button data-w="' + E(w) + '">' + E(w) + "</button>"; }).join("") +
    '</div><p style="font-weight:700;margin:6px 0" id="sx-apv"></p><div class="sx-row"><button class="sx-tool" id="sx-apr">Nom complet</button><button class="qgo" id="sx-aps">Enregistrer</button></div><p class="sx-msg" id="sx-m"></p>');
  function say(t, k) { var e = $("sx-m"); e.className = "sx-msg" + (k ? " " + k : ""); e.textContent = t; }
  function paint() {
    s.el.querySelectorAll("#sx-ap button").forEach(function (b) { b.classList.toggle("on", sel.indexOf(b.dataset.w) > -1); });
    $("sx-apv").textContent = "On t’appellera : " + (sel.length ? sel.join(" ") : m.nom);
  }
  s.el.querySelectorAll("#sx-ap button").forEach(function (b) { b.onclick = function () { var i = sel.indexOf(b.dataset.w); i > -1 ? sel.splice(i, 1) : sel.push(b.dataset.w); paint(); }; });
  function done(v, msg) { S.appel = v; greet(); drawFeed(); s.close(); toast(msg); }
  $("sx-apr").onclick = function () { L.db.doc("surnoms/" + m.num).delete().then(function () { done("", "Nom complet rétabli"); }).catch(function (e) { say(err(e), "ko"); }); };
  $("sx-aps").onclick = function () {
    if (!sel.length) { $("sx-apr").onclick(); return; }
    var v = sel.join(" "), b = this; b.disabled = true;
    L.db.doc("surnoms/" + m.num).set({ appel: v, maj: F().serverTimestamp() }).then(function () { done(v, "Enregistré ✅ On t’appellera " + v); }).catch(function (e) { b.disabled = false; say(err(e), "ko"); });
  };
  paint();
}
function toggleSearch() {
  var p = $("sx-sbar"), open = p.hidden;
  p.hidden = !open;
  if (open) { if (location.hash && location.hash !== "#home") location.hash = "home"; $("sx-q").focus(); }
  else { $("sx-q").value = ""; query = ""; shown = 6; drawFeed(); }
}
function toggleTheme() {
  var r = document.documentElement, c = r.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light"), n = c === "dark" ? "light" : "dark";
  r.setAttribute("data-theme", n); try { localStorage.setItem("l1icm_theme", n); } catch (e) {}
}

/* ---- Notifications ---- */
function unreadList() {
  var out = [], showRx = pref("n_react"), showCm = pref("n_com"), showBc = pref("n_bc");
  (S.notifs.concat(S.n0 || [])).forEach(function (n) {
    if ((n.kind === "react" || n.kind === "creact") && !showRx) return; if ((n.kind === "comment" || n.kind === "reply") && !showCm) return;
    out.push({ ico: (n.kind === "react" || n.kind === "creact") ? (n.texte || "👍") : "💬", t: n.nom + ({ react: " a réagi à ta publication", comment: " a commenté ta publication", reply: " a répondu à ton commentaire", creact: " a réagi à ton commentaire" }[n.kind] || " a interagi"), at: n.creeLe, neu: !n.lu });
  });
  if (showBc) S.bcast.forEach(function (b) { out.push({ ico: b.ico, t: b.t, at: b.at, neu: ms(b.at) > S.seen }); });
  return out.sort(function (a, b) { return ms(b.at) - ms(a.at); });
}
function badge() {
  var n = unreadList().filter(function (x) { return x.neu; }).length, i = document.querySelector("#bell i");
  if (i) { i.textContent = n > 9 ? "9+" : n; i.hidden = !n; }
}
function notifPanel() {
  var list = unreadList();
  var h = '<h3>🔔 Notifications <button data-x aria-label="Fermer">✕</button></h3>' + (list.length ? list.map(function (n) {
    return '<div class="sx-nt' + (n.neu ? " new" : "") + '"><i>' + E(n.ico) + "</i><span>" + E(n.t) + "<small>" + fmt(n.at) + "</small></span></div>";
  }).join("") : '<div class="sx-empty"><i>🔕</i>Rien de nouveau pour le moment.</div>');
  sheet(h);
  var now = Date.now(); S.seen = now; try { localStorage.setItem(lskey("seen"), String(now)); } catch (e) {}
  var b = L.db.batch(), k = 0;
  S.notifs.concat(S.n0 || []).forEach(function (n) { if (!n.lu) { b.update(L.db.doc("notifs/" + n.id), { lu: true }); n.lu = true; k++; } });
  if (k) b.commit().catch(function () {}); badge();
}
function notify(pour, kind, post, texte) {
  var m = me(); if (pour === m.num) return;
  L.db.collection("notifs").add({ pour: pour, de: m.num, nom: (m.appel || m.nom).slice(0, 120), kind: kind, postId: post.id, texte: texte || "", lu: false, creeLe: F().serverTimestamp() }).catch(function () {});
}

/* ---- Menu profil ---- */
function menu() {
  var dark = (document.documentElement.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light")) === "dark";
  function sw(on) { return '<span class="sw' + (on ? " on" : "") + '"></span>'; }
  var s = sheet('<h3>Réglages <button data-x aria-label="Fermer">✕</button></h3><div class="sx-menu">' +
    '<button data-a="compte">👤 Mon profil et mon compte</button>' +
    (L.admin ? '<button data-a="admin">🛡️ Espace admin</button>' : "") +
    (L.admin || !L.prof ? "" : '<button data-a="appel">✏️ Comment t’appeler ?</button>') +
    '<button data-a="tour">🎓 Revoir les nouveautés</button>' +
    '<button data-a="theme">🌙 Mode sombre ' + sw(dark) + "</button>" +
    '<button data-a="n_react">❤️ Alertes de réactions ' + sw(pref("n_react")) + "</button>" +
    '<button data-a="n_com">💬 Alertes de commentaires ' + sw(pref("n_com")) + "</button>" +
    '<button data-a="n_bc">📢 Annonces et nouveaux cours ' + sw(pref("n_bc")) + "</button></div>");
  s.el.querySelectorAll("[data-a]").forEach(function (b) {
    b.onclick = function () {
      var a = b.dataset.a;
      if (a === "appel") { s.close(); appelSheet(); return; }
      if (a === "tour") { s.close(); if (window.L1_TOUR) window.L1_TOUR(); return; }
      if (a === "compte" || a === "admin") { s.close(); location.hash = a; return; }
      if (a === "theme") toggleTheme(); else setPref(a, !pref(a));
      var on = a === "theme" ? !dark : pref(a); dark = a === "theme" ? !dark : dark;
      b.querySelector(".sw").classList.toggle("on", on); badge();
    };
  });
}

/* ---- Fil d'actualité ---- */
function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function match(p) { return !query || norm(p.texte + " " + p.nom).indexOf(query) > -1; }
var tab = "pour", shown = 6, WEEK = "", QA = {}, io = null;
var VER = '<svg class="sx-ver" viewBox="0 0 24 24" role="img" aria-label="Compte certifié"><path fill="#1877F2" d="M12 1l2.6 2 3.2-.3 1.2 3 3 1.2-.3 3.2 2 2.6-2 2.6.3 3.2-3 1.2-1.2 3-3.2-.3L12 23l-2.6-2-3.2.3-1.2-3-3-1.2.3-3.2L0 12l2-2.6-.3-3.2 3-1.2 1.2-3 3.2.3z"/><path d="M7.5 12.3l3 3 6-6.3" stroke="#fff" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function bdg(num, nom, badge) {
  if (PG().some(function (x) { return x.nom === nom; })) return ' <span class="sx-tag p">Page officielle</span>';
  if (num === 0 || badge === "admin" || ADMIN_NUMS.indexOf(num) > -1) return " " + VER + ' <span class="sx-tag a">Admin</span>';
  if (DELEG.indexOf(num) > -1) return ' <span class="sx-tag d">Délégué(e)</span>';
  if (num >= 900 && num < 1000) return ' <span class="sx-tag p">Prof</span>';
  return "";
}
function bots() {
  var B = window.L1_BOT || [], P = PG(), st = Date.parse(window.L1_BOT_START || "2099-01-01"), n = Date.now(), out = [];
  for (var k = 0; k < B.length; k++) {
    var at = st + k * 36e5; if (at > n) break;
    var pg = P.filter(function (x) { return x.id === B[k][0]; })[0]; if (!pg) continue;
    out.push({ id: "bot-" + k, num: 0, nom: pg.nom, texte: B[k][1], image: "", type: "post", epingle: false, rx: {}, creeLe: { toMillis: function () { return at; } }, virtual: true });
  }
  var CIt = courseItems();
  for (var j = 0; j < CIt.length; j++) {
    var t = st + 18e5 + j * 36e5; if (t > n) break; var x = CIt[j];
    out.push({ id: "cr-" + j, num: 0, nom: "📚 Mes cours", texte: "📘 À retenir · " + x.m + (x.c ? " · " + x.c : "") + "\n\n❓ " + x.q + "\n✅ " + x.ok + "\n💡 " + x.e, pdf: x.pdf, image: "", type: "post", epingle: false, rx: {}, creeLe: { toMillis: function () { return t; } }, virtual: true });
  }
  return out;
}
var CI = null, CC = null;
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuf(a, r) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function courseItems() {
  if (CI) return CI; var it = [], seen = {};
  function add(m, c, pdf, q) { var k = norm(q.q); if (seen[k] || !q.e) return; seen[k] = 1; it.push({ m: m, c: c, pdf: pdf, q: q.q, ok: q.o[q.a], o: q.o, a: q.a, e: q.e }); }
  try { if (window.ACADEMIE) ACADEMIE.matieres.forEach(function (m) { var mn = m.nom.split(" · ")[0]; m.chapitres.forEach(function (c) { c.qs.forEach(function (q) { add(mn, c.titre, c.fichier, q); }); }); }); } catch (e) {}
  try { if (window.QUIZ) QUIZ.banque.forEach(function (q) { add(q.m || QUIZ.matiere, "", "", q); }); } catch (e) {}
  CI = shuf(it, rng(20261129)); return CI;
}
function courseCards() {
  if (CC) return CC; var r = rng(77), items = courseItems().slice().reverse().slice(0, 60);
  CC = items.map(function (x) { var o = x.o.map(function (t, i) { return { t: t, i: i }; }); shuf(o, r); return { type: "quiz", tag: x.m, q: x.q, opts: o.map(function (y) { return y.t; }), rep: o.map(function (y) { return y.i; }).indexOf(x.a), expl: x.e }; });
  return CC;
}
function find(id) { return (S.extra && S.extra[id]) || S.posts.concat(bots()).filter(function (x) { return x.id === id; })[0]; }
function PG() { return window.L1_PAGES || []; }
function CD() { return (window.L1_CARDS || []).filter(function (c) { return c.type !== "quiz"; }).concat(courseCards()); }
function fol() { try { return JSON.parse(localStorage.getItem(lskey("fol")) || "[]"); } catch (e) { return []; } }
function score(p) { var n = Object.keys(p.rx || {}).length, age = (Date.now() - tm(p)) / 36e5; return (p.epingle ? 100 : 0) + (p.virtual ? 0 : 15 + (age < 1 ? 25 : 0)) + (String(p.id).indexOf("cr-") === 0 ? 12 : 0) + n * 2 + (fol().indexOf(p.nom) > -1 ? 8 : 0) + (p.type === "annonce" ? 6 : 0) + 30 / (1 + age / 10); }
function streak() {
  var k = lskey("streak"), d = new Date().toISOString().slice(0, 10), o = {};
  try { o = JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) {}
  if (o.last !== d) { var y = new Date(Date.now() - 864e5).toISOString().slice(0, 10); o = { last: d, n: o.last === y ? (o.n || 0) + 1 : 1 }; try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  return o.n || 1;
}
function head() {
  var z = $("sx-tabs"); if (!z) return; var f = fol();
  z.innerHTML = '<div class="sx-tabrow"><button data-tab="pour" class="' + (tab === "pour" ? "on" : "") + '">✨ Pour toi</button><button data-tab="rec" class="' + (tab === "rec" ? "on" : "") + '">🕒 Récents</button><span class="sx-streak" title="Jours de visite d’affilée">🔥 ' + streak() + " j</span></div>" +
    (PG().length ? '<div class="sx-pages">' + PG().map(function (p) { var on = f.indexOf(p.nom) > -1; return '<button data-pg="' + E(p.nom) + '" class="' + (on ? "on" : "") + '">' + E(p.nom) + " " + (on ? "✓" : "＋") + "</button>"; }).join("") + "</div>" : "");
}
function cardHTML(c, i) {
  if (c.type === "quiz") {
    var a = QA[i];
    return '<div class="sx-card" data-ci="' + i + '"><small>🧠 Mini-quiz</small><b>' + E(c.q) + "</b>" + c.opts.map(function (o, j) { return '<button data-o="' + j + '" class="' + (a == null ? "" : j === c.rep ? "ok" : j === a ? "ko" : "") + '"' + (a == null ? "" : " disabled") + ">" + E(o) + "</button>"; }).join("") + (a == null ? "" : "<p>" + (a === c.rep ? "Bravo ! " : "Pas tout à fait. ") + E(c.expl || "") + "</p>") + "</div>";
  }
  if (c.type === "cours") return '<div class="sx-card"><small>📚 Dernier cours ajouté</small><b>' + E(c.titre) + "</b><p>" + E(c.texte || "") + '</p><button data-go="acad" class="go">Ouvrir l’Académie</button></div>';
  return '<div class="sx-card"><small>' + E(c.tag || "💡 Le saviez-vous ?") + "</small><b>" + E(c.titre) + "</b><p>" + E(c.texte) + "</p></div>";
}
function drawFeed() {
  var z = $("sx-feed"); if (!z) return; head();
  var all = S.posts.concat(bots()).filter(match), best = null;
  all.forEach(function (p) { var n = Object.keys(p.rx || {}).length; if (!p.virtual && !p.epingle && Date.now() - tm(p) < 7 * 864e5 && n >= 3 && (!best || n > Object.keys(best.rx).length)) best = p; });
  WEEK = best ? best.id : "";
  var list = all.slice().sort(tab === "pour" ? function (a, b) { return score(b) - score(a); } : function (a, b) { return (b.epingle ? 1 : 0) - (a.epingle ? 1 : 0) || tm(b) - tm(a); });
  var open = {}; z.querySelectorAll(".sx-post").forEach(function (e) { if (e.querySelector(".sx-com")) open[e.dataset.id] = 1; });
  var h = "", cd = CD(), day = Math.floor(Date.now() / 864e5);
  list.slice(0, shown).forEach(function (p, i) {
    h += postHTML(p);
    if (!query && cd.length && (i + 1) % 4 === 0) { var ci = ((i + 1) / 4 - 1 + day) % cd.length; h += cardHTML(cd[ci], ci); }
  });
  if (!list.length) h = '<div class="sx-empty"><i>' + (query ? "🔎" : "📰") + "</i>" + (query ? "Aucune publication ne correspond." : "C’est calme ici… lance un truc !<br>Sois le premier à partager une nouvelle avec la classe !") + "</div>";
  else if (shown < list.length || (S.posts.length >= LIM && !query)) h += '<div id="sx-sent" class="sx-empty" style="padding:18px">Chargement…</div>';
  else h += '<div class="sx-card done"><i>🎉</i><b>Tu as tout vu, champion !</b><p>Tu as tout vu pour le moment. Reviens plus tard, ou va réviser un cours.</p><button data-go="acad" class="go">Aller à l’Académie</button></div>';
  z.innerHTML = h;
  var sc = $("sx-sc"); if (sc) sc.textContent = query ? (list.length ? list.length + " résultat" + (list.length > 1 ? "s" : "") : "Aucun résultat") : "";
  Object.keys(open).forEach(function (id) { openCom(id, true); });
  if (io) io.disconnect(); var se = $("sx-sent");
  if (se && window.IntersectionObserver) {
    io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; io.disconnect();
      if (shown < list.length) { shown += 5; drawFeed(); } else { LIM += 10; stopSubs(); startAll(); }
    }, { rootMargin: "500px" }); io.observe(se);
  }
}
document.addEventListener("click", function (e) {
  var t = e.target.closest("[data-tab]"); if (t) { tab = t.dataset.tab; shown = 6; drawFeed(); return; }
  var g = e.target.closest("[data-pg]"); if (g) { var f = fol(), i = f.indexOf(g.dataset.pg); i > -1 ? f.splice(i, 1) : f.push(g.dataset.pg); try { localStorage.setItem(lskey("fol"), JSON.stringify(f)); } catch (x) {} toast(i > -1 ? "Page retirée" : "Tu suis " + g.dataset.pg + " ✅"); drawFeed(); return; }
  var o = e.target.closest(".sx-card [data-o]"); if (o) { QA[+o.closest(".sx-card").dataset.ci] = +o.dataset.o; drawFeed(); return; }
  var go = e.target.closest("[data-go]"); if (go) location.hash = go.dataset.go;
});
function stopSubs() { subs.forEach(function (u) { try { u(); } catch (e) {} }); subs = []; }
function postHTML(p) {
  var m = me(), mine = p.num === m.num, rx = p.rx || {}, keys = Object.keys(rx), my = rx[String(m.num)];
  if (p.virtual) return '<article class="sx-post" data-id="' + E(p.id) + '"><div class="sx-ph">' + avatar(p.nom, 0) + '<div class="sx-who"><b>' + E(p.nom) + bdg(0, p.nom) + '</b><small>' + fmt(p.creeLe) + '</small></div></div><div class="sx-t">' + rich(p.texte) + '</div><div class="sx-act"><button data-a="share">↗ Partager</button></div></article>';
  var tally = {}; keys.forEach(function (k) { tally[rx[k]] = (tally[rx[k]] || 0) + 1; });
  var ico = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a]; }).slice(0, 3).map(function (k) { return RX[k] ? RX[k][0] : ""; }).join("");
  var wk = p.id === WEEK ? '<span class="sx-tag a" style="background:#F59E0B">🏆 De la semaine</span>' : "";
  var tag = wk + (p.type === "annonce" ? '<span class="sx-tag a">📌 Annonce</span>' : p.type === "question" ? '<span class="sx-tag q">❓ Question</span>' : "");
  var rl = PG().some(function (x) { return x.nom === p.nom; }) ? "Page" : role(p.num), yt = ytId(p.texte || "");
  return '<article class="sx-post' + (p.type === "annonce" ? " ann" : "") + '" data-id="' + E(p.id) + '"><div class="sx-ph">' +
    '<button data-a="prof" data-n="' + E(p.nom) + '" data-u="' + p.num + '" data-ap="' + E(p.appel || "") + '" aria-label="Voir le profil de ' + E(p.nom) + '" style="border:0;padding:0;background:none">' + avatar(p.nom, p.num) + "</button>" +
    '<div class="sx-who"><b><span class="sx-nm" data-a="prof" data-n="' + E(p.nom) + '" data-u="' + p.num + '" data-ap="' + E(p.appel || "") + '" role="link" tabindex="0">' + E(p.appel || p.nom) + "</span>" + bdg(p.num, p.nom, p.badge) + (p.epingle ? ' <span class="sx-tag p">📍 Épinglé</span>' : "") + tag + "</b><small>" + fmt(p.creeLe) + "</small></div>" +
    ((mine || L.admin) ? '<button class="sx-more" data-a="more" aria-label="Options">⋯</button>' : "") + "</div>" +
    (p.texte ? '<div class="sx-t">' + rich(p.texte) + "</div>" + (p.type === "annonce" && p.texte.length > 110 ? '<button class="sx-voir" data-a="voir">Voir plus ▾</button>' : "") : "") +
    (yt ? '<a class="sx-yt" href="https://youtu.be/' + yt + '" target="_blank" rel="noopener noreferrer"><img loading="lazy" alt="Vidéo YouTube" src="https://img.youtube.com/vi/' + yt + '/hqdefault.jpg"><span>▶</span></a>' : "") +
    (p.image && JPEG.test(p.image) ? '<img class="sx-img" loading="lazy" alt="Image de la publication" src="' + E(p.image) + '">' : "") +
    '<div class="sx-cnt"><span>' + (keys.length ? ico + " " + keys.length : "") + '</span><span data-a="com" style="cursor:pointer">Commentaires</span></div>' +
    '<div class="sx-act"><button data-a="like" class="' + (my ? "on" : "") + '" aria-label="Réagir">' + (my && RX[my] ? RX[my][0] + " " + RX[my][1] : "👍 J’aime") + '</button><button data-a="pick" aria-label="Choisir une réaction" style="flex:0 0 38px;padding:0">▴</button><button data-a="com">💬 Commenter</button><button data-a="share">↗ Partager</button></div></article>';
}
function react(id, type) {
  var p = find(id); if (!p || p.virtual) return;
  var k = String(me().num), cur = (p.rx || {})[k], up = {};
  if (cur === type) up["rx." + k] = F().delete(); else up["rx." + k] = type;
  L.db.doc("posts/" + id).update(up).then(function () { if (cur !== type) notify(p.num, "react", p, RX[type][0]); }).catch(function (e) { toast(err(e)); });
}
document.addEventListener("click", function (e) {
  var pk = document.querySelector(".sx-pick"); if (pk && !e.target.closest(".sx-pick") && !e.target.closest('[data-a="pick"],[data-pv="cpick"]')) pk.remove();
  var b = e.target.closest(".sx-post [data-a]");
  if (!b) {
    var c = e.target.closest(".sx-post");
    if (c && !c.closest(".sx-pv") && !e.target.closest("a,button,input,.sx-pick,.sx-card")) openPost(c.dataset.id);
    return;
  }
  var card = b.closest(".sx-post"), id = card.dataset.id, a = b.dataset.a, p = find(id);
  if (a === "like") { var mine = p && (p.rx || {})[String(me().num)]; react(id, mine || "like"); }
  else if (a === "pick") { if (pk) { pk.remove(); return; } var d = document.createElement("div"); d.className = "sx-pick"; d.innerHTML = Object.keys(RX).map(function (k) { return '<button data-k="' + k + '" aria-label="' + RX[k][1] + '">' + RX[k][0] + "</button>"; }).join(""); card.querySelector(".sx-act").appendChild(d); d.onclick = function (ev) { var x = ev.target.closest("[data-k]"); if (x) { d.remove(); react(id, x.dataset.k); } }; }
  else if (a === "com") { if (card.closest(".sx-pv")) { var inp = $("sx-pvi"); if (inp) inp.focus(); } else openPost(id, true); }
  else if (a === "voir") { var tx = card.querySelector(".sx-t"); tx.classList.toggle("open"); b.textContent = tx.classList.contains("open") ? "Voir moins ▴" : "Voir plus ▾"; }
  else if (a === "share") share(p);
  else if (a === "more") postMenu(p);
  else if (a === "prof") openProfile(b.dataset.n, +b.dataset.u, b.dataset.ap);
});
document.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.classList && e.target.classList.contains("sx-nm")) e.target.click(); });

function share(p) {
  var txt = (p.nom + " sur L1 ICM : " + (p.texte || "").slice(0, 140)).trim(), url = location.origin + location.pathname;
  if (navigator.share) navigator.share({ title: "L1 ICM", text: txt, url: url }).catch(function () {});
  else if (navigator.clipboard) navigator.clipboard.writeText(txt + " " + url).then(function () { toast("Lien copié ✅"); }, function () { toast("Copie impossible sur cet appareil."); });
}
function postMenu(p) {
  var s = sheet('<h3>Options <button data-x aria-label="Fermer">✕</button></h3><div class="sx-menu">' + (L.admin ? '<button data-a="pin">📍 ' + (p.epingle ? "Désépingler" : "Épingler en haut") + "</button>" : "") + '<button data-a="del">🗑️ Supprimer la publication</button></div><p class="sx-msg" id="sx-pm"></p>');
  s.el.querySelectorAll("[data-a]").forEach(function (b) {
    b.onclick = function () {
      if (b.dataset.a === "del" && !confirm("Supprimer cette publication ?")) return;
      var op = b.dataset.a === "del" ? L.db.doc("posts/" + p.id).delete() : L.db.doc("posts/" + p.id).update({ epingle: !p.epingle });
      op.then(function () { s.close(); toast(b.dataset.a === "del" ? "Publication supprimée" : "Mis à jour ✅"); }).catch(function (e) { var m = $("sx-pm"); m.className = "sx-msg ko"; m.textContent = err(e); });
    };
  });
}

/* ---- Commentaires ---- */
function openCom(id, quiet) {
  var card = document.querySelector('.sx-post[data-id="' + id + '"]'); if (!card) return;
  var old = card.querySelector(".sx-com"); if (old && !quiet) { old.remove(); return; }
  var box = old || document.createElement("div"); box.className = "sx-com"; box.innerHTML = '<div class="sx-empty" style="padding:6px">Chargement…</div>'; if (!old) card.appendChild(box);
  L.db.collection("posts/" + id + "/commentaires").orderBy("creeLe").get().then(function (q) {
    var p = S.posts.filter(function (x) { return x.id === id; })[0] || {}, m = me();
    var h = q.docs.map(function (d) {
      var c = d.data(), can = L.admin || c.num === m.num || p.num === m.num;
      return '<div class="sx-c">' + avatar(c.nom, c.num) + '<div class="sx-cb"><b>' + E(c.appel || c.nom) + bdg(c.num, c.nom, c.badge) + '</b>' + E(c.texte) + '<small> · ' + L.ago(c.creeLe) + "</small>" + (can ? ' <button class="sx-x" data-d="' + d.id + '" aria-label="Supprimer">✕</button>' : "") + "</div></div>";
    }).join("") || '<p class="sx-msg" style="margin:0">Personne n’a commenté… ose le premier 😄</p>';
    box.innerHTML = h + '<div class="sx-cf"><input maxlength="300" placeholder="Écrire un commentaire…" aria-label="Écrire un commentaire"><button>Envoyer</button></div>';
    var inp = box.querySelector("input"), bt = box.querySelector(".sx-cf button");
    function send() {
      var t = inp.value.trim(); if (!t) return; bt.disabled = true;
      L.db.collection("posts/" + id + "/commentaires").add(withBadge({ num: m.num, nom: m.nom.slice(0, 120), texte: t, creeLe: F().serverTimestamp() }))
        .then(function () { if (p.id) notify(p.num, "comment", p, t.slice(0, 60)); openCom(id, true); }).catch(function (e) { bt.disabled = false; toast(err(e)); });
    }
    bt.onclick = send; inp.onkeydown = function (e) { if (e.key === "Enter") send(); };
    box.querySelectorAll("[data-d]").forEach(function (x) { x.onclick = function () { L.db.doc("posts/" + id + "/commentaires/" + x.dataset.d).delete().then(function () { openCom(id, true); }).catch(function (e) { toast(err(e)); }); }; });
  }).catch(function (e) { box.innerHTML = '<p class="sx-msg ko">' + E(err(e)) + "</p>"; });
}

/* ---- Publier ---- */
function composer() {
  var m = me(), img = "", type = "post", can = L.canPost || m.adm;
  var s = sheet('<h3>Nouvelle publication <button data-x aria-label="Fermer">✕</button></h3>' +
    '<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px">' + avatar(m.nom, m.num) + "<b>" + E(m.appel || m.nom) + "</b></div>" +
    '<textarea id="sx-t" maxlength="1000" placeholder="Raconte, quoi de neuf ? (tu peux coller un lien YouTube)"></textarea>' +
    '<div class="sx-chips" id="sx-ty"><button data-t="post" class="on">💬 Publication</button><button data-t="question">❓ Question</button>' + (can ? '<button data-t="annonce">📌 Annonce</button>' : "") + "</div>" +
    '<div id="sx-pv"></div><div class="sx-row"><button class="sx-tool" id="sx-ph">🖼️ Photo</button><button class="qgo" id="sx-go">Publier</button></div><p class="sx-msg" id="sx-m"></p>');
  function say(t, k) { var e = $("sx-m"); e.className = "sx-msg" + (k ? " " + k : ""); e.textContent = t; }
  s.el.querySelectorAll("#sx-ty button").forEach(function (b) { b.onclick = function () { type = b.dataset.t; s.el.querySelectorAll("#sx-ty button").forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
  $("sx-ph").onclick = function () { pickPhoto(function (d) { img = d; $("sx-pv").innerHTML = '<div class="sx-prev"><img alt="Aperçu" src="' + d + '"><button aria-label="Retirer la photo">✕</button></div>'; $("sx-pv").querySelector("button").onclick = function () { img = ""; $("sx-pv").innerHTML = ""; }; }, function (t) { say(t, "ko"); }); };
  $("sx-go").onclick = function () {
    var t = $("sx-t").value.trim(); if (!t && !img) { say("Écris un message ou ajoute une photo.", "ko"); return; }
    var b = this; b.disabled = true; b.textContent = "Publication…"; say("");
    L.db.collection("posts").add(withBadge({ num: m.num, nom: m.nom.slice(0, 120), texte: t, image: img, type: type, epingle: false, rx: {}, creeLe: F().serverTimestamp() }))
      .then(function () { s.close(); toast("Publié ✅"); }).catch(function (e) { b.disabled = false; b.textContent = "Publier"; say(err(e), "ko"); });
  };
}

/* ---- Stories (24 h) ---- */
function vstories() {
  var D = window.L1_STORIES || [], out = [], d = new Date(), day0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), day = Math.floor(day0 / 864e5);
  PG().forEach(function (pg) {
    var its = [], k;
    if (pg.id === "cours") { var ci = courseItems(); if (ci.length) for (k = 0; k < 2; k++) { var x = ci[(day * 2 + k) % ci.length]; its.push({ t: ("❓ " + x.q + "\n\n✅ " + x.ok).slice(0, 230), bg: 1 }); } }
    else { var own = D.filter(function (s) { return s[0] === pg.id; }); if (own.length) for (k = 0; k < 2; k++) { var y = own[(day * 2 + k) % own.length]; its.push({ t: y[1], bg: y[2] }); } }
    its.forEach(function (it, i) { var at = day0 + (i + 1) * 6e4; out.push({ id: "st-" + day + "-" + pg.id + "-" + i, num: 0, nom: pg.nom, texte: it.t, image: "", bg: it.bg, creeLe: { toMillis: function () { return at; } }, virtual: true }); });
  });
  return out;
}
function groups() {
  var g = {}; S.stories.concat(vstories()).forEach(function (x) { var k = x.virtual ? "p:" + x.nom : x.num; (g[k] = g[k] || []).push(x); });
  return Object.keys(g).map(function (k) { var a = g[k].sort(function (p, q) { return ms(p.creeLe) - ms(q.creeLe); }); return { virt: !!a[0].virtual, num: a[0].num, nom: a[0].nom, items: a, last: ms(a[a.length - 1].creeLe) }; }).sort(function (a, b) { return b.last - a.last; });
}
function viewed() { try { return JSON.parse(localStorage.getItem(lskey("sv")) || "{}"); } catch (e) { return {}; } }
function drawStories() {
  var z = $("sx-sto"); if (!z) return; var m = me(), v = viewed(), G = groups();
  z.innerHTML = '<button class="sx-st" id="sx-add" aria-label="Ajouter une story"><div class="sx-ring add">+</div><small>Ma story</small></button>' +
    G.map(function (g, i) { var seen = g.items.every(function (x) { return v[x.id]; }); return '<button class="sx-st" data-g="' + i + '" aria-label="Story de ' + E(g.nom) + '"><div class="sx-ring' + (seen ? " seen" : "") + '"><div>' + fill(avatar(g.nom, g.num), 30) + "</div></div><small>" + (!g.virt && g.num === m.num ? "Toi" : E(g.items[0].appel || g.nom.split(/\s+/).filter(function (w) { return w !== w.toUpperCase(); })[0] || g.nom.split(" ")[0])) + "</small></button>"; }).join("");
  $("sx-add").onclick = storyForm;
  z.querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { playStory(G, +b.dataset.g, 0); }; });
}
function storyForm() {
  var bg = 0, img = "";
  var s = sheet('<h3>Nouvelle story <button data-x aria-label="Fermer">✕</button></h3><textarea id="sx-st" maxlength="200" style="min-height:90px" placeholder="Partage une petite actu (visible 24 h)…"></textarea><div class="sx-bgs" id="sx-bg">' + BGS.map(function (g, i) { return '<button data-i="' + i + '" class="' + (i ? "" : "on") + '" style="background:' + g + '" aria-label="Couleur ' + (i + 1) + '"></button>'; }).join("") + '</div><div id="sx-pv"></div><div class="sx-row"><button class="sx-tool" id="sx-ph">🖼️ Photo</button><button class="qgo" id="sx-go">Publier</button></div><p class="sx-msg" id="sx-m"></p>');
  function say(t, k) { var e = $("sx-m"); e.className = "sx-msg" + (k ? " " + k : ""); e.textContent = t; }
  s.el.querySelectorAll("#sx-bg button").forEach(function (b) { b.onclick = function () { bg = +b.dataset.i; s.el.querySelectorAll("#sx-bg button").forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
  $("sx-ph").onclick = function () { pickPhoto(function (d) { img = d; $("sx-pv").innerHTML = '<div class="sx-prev"><img alt="Aperçu" src="' + d + '"></div>'; }, function (t) { say(t, "ko"); }); };
  $("sx-go").onclick = function () {
    var t = $("sx-st").value.trim(); if (!t && !img) { say("Écris un texte ou ajoute une photo.", "ko"); return; }
    var b = this, m = me(); b.disabled = true; b.textContent = "Publication…";
    var ex = firebase.firestore.Timestamp.fromMillis(Date.now() + 24 * 3600 * 1000 - 60000);
    L.db.collection("stories").add(withBadge({ num: m.num, nom: m.nom.slice(0, 120), texte: t, image: img, bg: bg, creeLe: F().serverTimestamp(), expire: ex }))
      .then(function () { s.close(); toast("Story publiée ✅"); }).catch(function (e) { b.disabled = false; b.textContent = "Publier"; say(err(e), "ko"); });
  };
}
function playStory(G, gi, si) {
  var g = G[gi]; if (!g) return; var it = g.items[si], m = me(), timer, ov = document.createElement("div"); ov.className = "sx-sv";
  var v = viewed(); v[it.id] = 1; try { localStorage.setItem(lskey("sv"), JSON.stringify(v)); } catch (e) {}
  ov.innerHTML = '<div class="sx-bars">' + g.items.map(function (_, i) { return '<i class="' + (i < si ? "done" : i === si ? "run" : "") + '"><b></b></i>'; }).join("") + "</div>" +
    '<div class="sx-svh">' + avatar(g.nom, g.num) + "<div><b>" + E(g.items[0].appel || g.nom) + bdg(g.num, g.nom, g.items[0].badge) + "</b><small>" + L.ago(it.creeLe) + "</small></div>" + ((!it.virtual && (L.admin || g.num === m.num)) ? '<button data-a="del" aria-label="Supprimer la story" style="font-size:18px">🗑️</button>' : "") + '<button data-a="x" aria-label="Fermer" style="margin-left:0">✕</button></div>' +
    '<div class="sx-svb" style="background:' + BGS[+it.bg || 0] + '">' + (it.image && JPEG.test(it.image) ? '<img alt="" src="' + E(it.image) + '">' : "") + (it.texte ? "<p" + (it.texte.length > 110 ? ' style="font-size:clamp(17px,4.8vw,23px)"' : "") + ">" + E(it.texte) + "</p>" : "") + '<button class="l" data-a="prev" aria-label="Précédent"></button><button class="r" data-a="next" aria-label="Suivant"></button></div>';
  function end() { clearTimeout(timer); ov.remove(); drawStories(); }
  function next() { clearTimeout(timer); ov.remove(); if (si + 1 < g.items.length) playStory(G, gi, si + 1); else if (gi + 1 < G.length) playStory(G, gi + 1, 0); else drawStories(); }
  function prev() { clearTimeout(timer); ov.remove(); if (si > 0) playStory(G, gi, si - 1); else if (gi > 0) playStory(G, gi - 1, 0); else playStory(G, gi, 0); }
  ov.onclick = function (e) { var a = e.target.closest("[data-a]"); if (!a) return; a = a.dataset.a;
    if (a === "x") end(); else if (a === "next") next(); else if (a === "prev") prev();
    else if (a === "del" && confirm("Supprimer cette story ?")) { clearTimeout(timer); L.db.doc("stories/" + it.id).delete().then(function () { ov.remove(); toast("Story supprimée"); }).catch(function (er) { toast(err(er)); }); } };
  document.body.appendChild(ov); timer = setTimeout(next, 5000);
}


/* ============================================================
   Écrans plein page : publication (type Facebook/Twitter), profil, page
   ============================================================ */
var STACK = [];
S.extra = {};
window.addEventListener("popstate", function () { var c = STACK.pop(); if (c) c(); });
function screen(cls, html, onClose) {
  var ov = document.createElement("div"); ov.className = cls; ov.innerHTML = html; document.body.appendChild(ov); document.body.classList.add("sx-lock");
  var closed = false;
  function done() { if (closed) return; closed = true; ov.remove(); if (onClose) onClose(); if (!STACK.length) document.body.classList.remove("sx-lock"); }
  try { history.pushState({ sx: 1 }, ""); STACK.push(done); } catch (e) { STACK.push(done); }
  return { el: ov, close: function () { if (STACK.length && STACK[STACK.length - 1] === done) { try { history.back(); } catch (e) { STACK.pop(); done(); } } else done(); } };
}
function rxIco(rx) { var t = {}; Object.keys(rx || {}).forEach(function (k) { t[rx[k]] = (t[rx[k]] || 0) + 1; }); return Object.keys(t).sort(function (a, b) { return t[b] - t[a]; }).slice(0, 3).map(function (k) { return RX[k] ? RX[k][0] : ""; }).join(""); }

function openPost(id, focus) {
  var p0 = find(id); if (!p0 && !L) return;
  var virt = p0 && p0.virtual, coms = [], rep = null, unsubs = [];
  var sc = screen("sx-pv", '<div class="sx-pvh"><button data-pv="x" aria-label="Retour">←</button><b>Publication</b></div><div class="sx-pvb"><div id="sx-pvp"></div><div id="sx-pvc"></div></div><div class="sx-pvf" id="sx-pvf"></div>', function () { unsubs.forEach(function (u) { try { u(); } catch (e) {} }); delete S.extra[id]; });
  var ov = sc.el;
  function cur() { return S.extra[id] || find(id); }
  function drawPost() { var q = cur(); if (!q) return; $("sx-pvp").innerHTML = postHTML(q) + (q.pdf && /^[\w\-\/.%]+$/.test(q.pdf) ? "" : ""); }
  function drawFoot() {
    var f = $("sx-pvf"); if (!f) return; if (virt) { f.hidden = true; return; }
    var old = $("sx-pvi") ? $("sx-pvi").value : "";
    f.innerHTML = (rep ? '<div class="sx-rep">Réponse à <b>' + E(rep.nom) + '</b><button data-pv="norep" aria-label="Annuler">✕</button></div>' : "") +
      '<div class="sx-cf"><input id="sx-pvi" maxlength="300" placeholder="' + (rep ? "Écrire une réponse…" : "Écrire un commentaire…") + '" aria-label="Commentaire"><button data-pv="send">Envoyer</button></div>';
    $("sx-pvi").value = old; $("sx-pvi").onkeydown = function (e) { if (e.key === "Enter") send(); };
  }
  function comHTML(c, isRep) {
    var m = me(), post = cur() || {}, rx = c.rx, has = rx && typeof rx === "object", keys = has ? Object.keys(rx) : [], my = has ? rx[String(m.num)] : null;
    var can = L.admin || c.num === m.num || post.num === m.num;
    return '<div class="sx-c' + (isRep ? " rep" : "") + '" data-c="' + E(c.id) + '"><button class="sxb" data-pv="prof" data-n="' + E(c.nom) + '" data-u="' + c.num + '" data-ap="' + E(c.appel || "") + '" aria-label="Profil de ' + E(c.nom) + '">' + avatar(c.nom, c.num) + '</button><div class="sx-cw"><div class="sx-cb"><b><span class="sx-nm" data-pv="prof" data-n="' + E(c.nom) + '" data-u="' + c.num + '" data-ap="' + E(c.appel || "") + '">' + E(c.appel || c.nom) + "</span>" + bdg(c.num, c.nom, c.badge) + "</b>" + E(c.texte) + (keys.length ? '<span class="sx-crx">' + rxIco(rx) + " " + keys.length + "</span>" : "") + "</div>" +
      '<div class="sx-ca"><small>' + L.ago(c.creeLe) + "</small>" + (has ? '<button data-pv="clike" class="' + (my ? "on" : "") + '">' + (my && RX[my] ? RX[my][1] : "J’aime") + '</button><button data-pv="cpick" aria-label="Choisir une réaction">▾</button>' : "") + '<button data-pv="reply">Répondre</button>' + (can ? '<button data-pv="cdel">Supprimer</button>' : "") + "</div></div></div>";
  }
  function drawComs() {
    var z = $("sx-pvc"); if (!z) return; if (virt) { z.innerHTML = ""; return; }
    var ids = {}; coms.forEach(function (c) { ids[c.id] = 1; });
    var tops = coms.filter(function (c) { return !c.parent || !ids[c.parent]; }), kids = {};
    coms.filter(function (c) { return c.parent && ids[c.parent]; }).forEach(function (c) { (kids[c.parent] = kids[c.parent] || []).push(c); });
    z.innerHTML = '<div class="sx-ch">' + (coms.length ? coms.length + " commentaire" + (coms.length > 1 ? "s" : "") : "Commentaires") + "</div>" +
      (tops.length ? tops.map(function (c) { return comHTML(c, false) + (kids[c.id] || []).map(function (k) { return comHTML(k, true); }).join(""); }).join("") : '<div class="sx-empty" style="padding:18px"><i>💬</i>Personne n’a commenté… ose le premier 😄</div>');
  }
  function send() {
    var inp = $("sx-pvi"), t = inp.value.trim(); if (!t) return; var m = me(), post = cur() || {}, btn = ov.querySelector('[data-pv="send"]'); btn.disabled = true;
    var doc = { num: m.num, nom: m.nom.slice(0, 120), texte: t, rx: {}, creeLe: F().serverTimestamp() };
    if (rep) doc.parent = rep.top;
    L.db.collection("posts/" + id + "/commentaires").add(withBadge(doc)).then(function () {
      if (rep) { notify(rep.num, "reply", post, t.slice(0, 60)); if (post.num !== rep.num) notify(post.num, "comment", post, t.slice(0, 60)); } else notify(post.num, "comment", post, t.slice(0, 60));
      inp.value = ""; rep = null; drawFoot(); btn.disabled = false;
    }).catch(function (e) { btn.disabled = false; toast(err(e)); });
  }
  function cReact(cid, type) {
    var c = coms.filter(function (x) { return x.id === cid; })[0]; if (!c || !c.rx) return;
    var k = String(me().num), curr = c.rx[k], up = {};
    up["rx." + k] = curr === type ? F().delete() : type;
    L.db.doc("posts/" + id + "/commentaires/" + cid).update(up).then(function () { if (curr !== type) notify(c.num, "creact", cur() || { id: id }, RX[type][0]); }).catch(function (e) { toast(err(e)); });
  }
  ov.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pv]"); if (!b) return; var a = b.dataset.pv, row = b.closest(".sx-c"), cid = row && row.dataset.c;
    if (a === "x") sc.close();
    else if (a === "prof") openProfile(b.dataset.n, +b.dataset.u, b.dataset.ap);
    else if (a === "send") send();
    else if (a === "norep") { rep = null; drawFoot(); }
    else if (a === "reply") { var c = coms.filter(function (x) { return x.id === cid; })[0]; if (!c) return; rep = { top: c.parent || c.id, nom: c.appel || c.nom, num: c.num }; drawFoot(); $("sx-pvi").focus(); }
    else if (a === "clike") { var cc = coms.filter(function (x) { return x.id === cid; })[0]; cReact(cid, (cc && cc.rx && cc.rx[String(me().num)]) || "like"); }
    else if (a === "cpick") { var old = ov.querySelector(".sx-pick"); if (old) { old.remove(); return; } var d = document.createElement("div"); d.className = "sx-pick"; d.style.cssText = "position:absolute;margin-top:-52px"; d.innerHTML = Object.keys(RX).map(function (k) { return '<button data-k="' + k + '">' + RX[k][0] + "</button>"; }).join(""); b.parentNode.style.position = "relative"; b.parentNode.appendChild(d); d.onclick = function (ev) { var x = ev.target.closest("[data-k]"); if (x) { d.remove(); cReact(cid, x.dataset.k); } }; }
    else if (a === "cdel") { if (confirm("Supprimer ce commentaire ?")) L.db.doc("posts/" + id + "/commentaires/" + cid).delete().catch(function (er) { toast(err(er)); }); }
  });
  if (!virt) {
    unsubs.push(L.db.doc("posts/" + id).onSnapshot(function (d) { if (!d.exists) { toast("Cette publication n’existe plus"); sc.close(); return; } var o = d.data(); o.id = id; S.extra[id] = o; drawPost(); drawComs(); }, function () {}));
    unsubs.push(L.db.collection("posts/" + id + "/commentaires").orderBy("creeLe").onSnapshot(function (q) { coms = q.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); drawComs(); }, function () {}));
  }
  drawPost(); drawComs(); drawFoot();
  if (focus && !virt) setTimeout(function () { var i = $("sx-pvi"); if (i) i.focus(); }, 250);
}

var REL = { couple: "💑 En couple", celib: "🙋 Célibataire", complique: "🤷 C’est compliqué" };
function openProfile(nom, num, appel) {
  if (!nom || (num === 0 && nom === "Administration")) return;
  if (PG().some(function (x) { return x.nom === nom; })) { pageSheet(nom); return; }
  var d = L.pub[nom] || {}, m = me(), mine = num === m.num && !L.admin, shownName = mine ? (m.appel || nom) : (appel || nom);
  var fb = typeof d.facebook === "string" && /^https:\/\//.test(d.facebook) ? d.facebook : "";
  var sc = screen("sx-pf", '<div class="sx-pvh"><button data-pf="x" aria-label="Retour">←</button><b>Profil</b></div><div class="sx-pvb"><div class="sx-cover"></div><div class="sx-pfh"><div class="sx-pfa">' + fill(avatar(nom, num), 44) + "</div><h2>" + E(shownName) + bdg(num, nom, "") + '</h2>' +
    (shownName !== nom ? "<small>" + E(nom) + "</small>" : "") + '<div class="sx-pfm">' + (num >= 900 && num < 1000 ? "Enseignant(e)" : "Étudiant(e) · L1 " + (num >= 10000 && window.FILINFO ? FILINFO(num).nom + " · n° " + FILINFO(num).n : "ICM · n° " + num)) + (d.relation && REL[d.relation] ? " · " + REL[d.relation] : "") + "</div>" +
    (d.bio ? '<p class="sx-pfb">' + E(d.bio) + "</p>" : '<p class="sx-pfb vide">' + (mine ? "Tu n’as pas encore écrit de bio." : "Pas encore de bio.") + "</p>") +
    '<div class="sx-pfx">' + (fb ? '<a class="sx-pdf" href="' + E(fb) + '" target="_blank" rel="noopener noreferrer">Voir sur Facebook</a>' : "") + (mine ? '<button class="sx-pdf" data-pf="edit" style="border:0">✏️ Modifier mon profil</button>' : "") + '</div></div><div class="sx-ch" style="padding:0 4px">Publications</div><div id="sx-pfl"><div class="sx-skel"></div></div></div>');
  var ov = sc.el;
  ov.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pf]"); if (b) { if (b.dataset.pf === "x") sc.close(); else if (b.dataset.pf === "edit") { sc.close(); setTimeout(function () { location.hash = "compte"; }, 80); } return; }
    var it = e.target.closest("[data-op]"); if (it) openPost(it.dataset.op);
  });
  if (num === 0 && !L.admin) { $("sx-pfl").innerHTML = ""; return; }
  L.db.collection("posts").where("num", "==", num).limit(20).get().then(function (q) {
    var a = q.docs.map(function (x) { var o = x.data(); o.id = x.id; return o; }).sort(function (x, y) { return tm(y) - tm(x); });
    $("sx-pfl").innerHTML = a.length ? a.map(function (p) { return '<div class="sx-pfp" data-op="' + E(p.id) + '" role="button" tabindex="0"><small>' + fmt(p.creeLe) + "</small>" + (p.texte ? "<p>" + E(p.texte) + "</p>" : "") + (p.image && JPEG.test(p.image) ? '<img alt="" loading="lazy" src="' + E(p.image) + '">' : "") + "<span>" + (Object.keys(p.rx || {}).length ? rxIco(p.rx) + " " + Object.keys(p.rx).length + " · " : "") + "Voir la publication ›</span></div>"; }).join("") : '<div class="sx-empty"><i>📝</i>' + (mine ? "Tu n’as rien posté… allez, présente-toi !" : "C’est calme ici… lance un truc !") + "</div>";
  }).catch(function (e) { $("sx-pfl").innerHTML = '<p class="sx-msg ko">' + E(err(e)) + "</p>"; });
}
function pageSheet(nom) {
  var f = fol(), on = f.indexOf(nom) > -1, pg = PG().filter(function (x) { return x.nom === nom; })[0] || {};
  var s = sheet('<h3>' + E(nom) + ' <button data-x aria-label="Fermer">✕</button></h3><p style="margin:0 0 6px"><span class="sx-tag p">Page officielle</span></p><p class="sx-msg" style="color:var(--ink);font-size:15px">' + E(pg.desc || "Contenus éducatifs publiés régulièrement pour la classe.") + '</p><div class="sx-row"><button class="qgo" id="sx-pgf">' + (on ? "Ne plus suivre ✓" : "Suivre cette page ＋") + "</button></div>");
  $("sx-pgf").onclick = function () { var ff = fol(), i = ff.indexOf(nom); i > -1 ? ff.splice(i, 1) : ff.push(nom); try { localStorage.setItem(lskey("fol"), JSON.stringify(ff)); } catch (x) {} s.close(); toast(i > -1 ? "Page retirée" : "Tu suis " + nom + " ✅"); drawFeed(); };
}

/* ---- Démarrage : à chaque rendu de comptes.js ---- */
window.addEventListener("l1:render", function () {
  L = window.L1; if (!L) return;
  if (L.ok && !started) { started = true; try { mount(); bar(); startAll(); } catch (e) { console.error("[L1]", e); } }
  else if (!L.ok && started) stopAll();
  else if (L.ok) { try { bar(); } catch (e) {} }
});
})();
