/* ============================================================
   L1 ICM · Animation « mise à jour » + visite guidée
   S'affiche UNE fois par étudiant et par version (VERSION ci-dessous).
   Pour la réafficher à tous après une future mise à jour : change VERSION
   et ajoute des étapes dans STEPS. Chacun peut aussi la revoir depuis
   le menu de son avatar (« Revoir les nouveautés »).
   ============================================================ */
(function () {
"use strict";
var VERSION = "2026-11-v2";
var NEW = "✨ Nouveau", OLD = "📌 Déjà là";
var STEPS = [
  { sel: "#sbtn", ico: "🔍", tag: NEW, t: "Recherche", d: "Cherche une publication, un cours ou une matière. Les accents ne gênent pas." },
  { sel: "#bell", ico: "🔔", tag: NEW, t: "Notifications", d: "Réactions, commentaires, annonces et nouveaux cours. Le chiffre rouge compte ce que tu n’as pas vu." },
  { sel: "#sx-sto", ico: "⭕", tag: NEW, t: "Stories de 24 h", d: "Partage une petite actu en texte ou en photo. Elle disparaît après 24 heures. Les pages (Science, Robotique, Mes cours…) publient aussi leurs stories chaque jour." },
  { sel: "#sx-comp", ico: "✍️", tag: NEW, t: "Publier dans la classe", d: "Écris une publication, pose une question ou ajoute une photo. Les délégués et l’admin peuvent aussi publier des annonces." },
  { sel: "#sx-tabs", ico: "✨", tag: NEW, t: "Pour toi · Récents · 🔥", d: "« Pour toi » met en avant ce qui t’intéresse, « Récents » suit l’ordre du temps. Le 🔥 compte tes jours de visite d’affilée." },
  { sel: ".sx-pages", ico: "📚", tag: NEW, t: "Pages à suivre", d: "Science, Robotique, Informatique, Management, Multimédia et « Mes cours » : des contenus éducatifs chaque heure. Touche une page pour la suivre." },
  { sel: "#sx-feed .sx-post", ico: "💬", tag: NEW, t: "Réactions, commentaires, partage", d: "Appuie sur J’aime, ou sur ▴ pour choisir J’adore, Haha, Wow. Les badges montrent l’admin ✔, les délégués et les profs." },
  { sel: "#acc", ico: "👤", tag: NEW, t: "Ton menu", d: "Mode sombre, alertes à régler, accès à ton profil, à l’admin si tu l’es, et ce tutoriel quand tu veux." },
  { sel: ".hnext", ico: "⏰", tag: OLD, t: "Prochain cours", d: "Le prochain cours de ton groupe, avec l’heure, l’enseignant et la salle." },
  { sel: ".qa", ico: "⚡", tag: OLD, t: "Raccourcis", d: "Quiz du jour, annonces officielles, leçons en PDF, planning et la classe, en un toucher." },
  { sel: '#tabs [data-h="acad"]', ico: "🎓", tag: OLD, t: "Académie", d: "Révise par matière et par chapitre, gagne de l’XP, garde ta série et regarde le classement." },
  { sel: '#tabs [data-h="edt"]', ico: "🗓️", tag: OLD, t: "Planning", d: "L’emploi du temps de la semaine, avec le jour actuel en surbrillance." },
  { sel: '#tabs [data-h="cls"]', ico: "👥", tag: OLD, t: "Communauté", d: "La liste de la classe et les profils, les confessions anonymes et les sondages." },
  { sel: '#tabs [data-h="compte"]', ico: "🙋", tag: OLD, t: "Profil", d: "Ta photo, ta bio, tes informations et ta déconnexion. L’admin garde la main sur les inscriptions." }
];
var $ = function (i) { return document.getElementById(i); };
var busy = false, tries = 0;
function key() { var L = window.L1; return "l1icm_maj_" + (L && L.prof && L.prof.num != null ? L.prof.num : "admin"); }
function seen() { try { return localStorage.getItem(key()) === VERSION; } catch (e) { return true; } }
function mark() { try { localStorage.setItem(key(), VERSION); } catch (e) {} }
function el(h) { var d = document.createElement("div"); d.innerHTML = h; return d.firstChild; }

/* ---- Écran d'ouverture animé ---- */
function splash() {
  var ov = el('<div class="nv-splash" role="dialog" aria-modal="true" aria-label="Mise à jour de L1 ICM">' +
    '<div class="nv-spark" aria-hidden="true">' + new Array(14).join("<i></i>") + "</div>" +
    '<div class="nv-logo">🎓</div><h2>Le site vient d’être mis à jour</h2><p>L1 ICM devient une vraie communauté d’étudiants.</p>' +
    '<ul><li style="--i:0">📰 Un fil d’actualité avec stories</li><li style="--i:1">💬 Réactions et commentaires</li><li style="--i:2">📚 Du contenu tiré de tes cours</li><li style="--i:3">🔔 Notifications et mode sombre</li></ul>' +
    '<button class="nv-go" id="nv-start">Voir les nouveautés (1 min)</button><button class="nv-skip" id="nv-later">Plus tard</button></div>');
  document.body.appendChild(ov);
  $("nv-later").onclick = function () { ov.remove(); mark(); busy = false; };
  $("nv-start").onclick = function () { ov.remove(); tour(0); };
}

/* ---- Visite guidée avec projecteur sur la vraie page ---- */
function tour(i) {
  var list = STEPS.filter(function (s) { return document.querySelector(s.sel); });
  if (!list.length) { mark(); busy = false; return; }
  if (location.hash && location.hash !== "#home") location.hash = "home";
  var hole = el('<div class="nv-hole"></div>'), tip = el('<div class="nv-tip" role="dialog" aria-live="polite"></div>');
  document.body.appendChild(hole); document.body.appendChild(tip);
  var n = i, target = null;
  function end() { hole.remove(); tip.remove(); window.removeEventListener("resize", place); mark(); busy = false; }
  function place() {
    if (!target) return;
    var r = target.getBoundingClientRect(), pad = 6, vw = innerWidth, vh = innerHeight;
    hole.style.cssText = "left:" + (r.left - pad) + "px;top:" + (r.top - pad) + "px;width:" + (r.width + pad * 2) + "px;height:" + (r.height + pad * 2) + "px";
    var th = tip.offsetHeight, below = vh - r.bottom > th + 24, y = below ? r.bottom + 14 : Math.max(10, r.top - th - 14);
    if (r.height > vh * 0.5) y = vh - th - 90;
    var w = Math.min(340, vw - 24), x = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), vw - w - 12);
    tip.style.cssText = "width:" + w + "px;left:" + x + "px;top:" + y + "px";
  }
  function show() {
    var s = list[n]; target = document.querySelector(s.sel);
    var fixed = target.closest("#tabs,.bar"); if (!fixed) target.scrollIntoView({ block: "center", behavior: "smooth" });
    var last = n === list.length - 1;
    tip.innerHTML = '<small class="' + (s.tag === NEW ? "n" : "o") + '">' + s.tag + "</small><b>" + s.ico + " " + s.t + "</b><p>" + s.d + '</p><div class="nv-dots">' + list.map(function (_, k) { return "<i" + (k === n ? ' class="on"' : "") + "></i>"; }).join("") + '</div><div class="nv-row"><button id="nv-x">' + (last ? "" : "Passer") + '</button><button id="nv-n" class="nv-go">' + (last ? "Terminer 🎉" : "Suivant") + "</button></div>";
    $("nv-x").onclick = end; $("nv-n").onclick = function () { if (last) { end(); toast(); } else { n++; show(); } };
    tip.classList.remove("pop"); void tip.offsetWidth; tip.classList.add("pop");
    setTimeout(place, fixed ? 30 : 450); setTimeout(place, fixed ? 120 : 800);
  }
  window.addEventListener("resize", place); show();
}
function toast() { var t = el('<div class="sx-toast">C’est parti ! Bonne découverte 🎉</div>'); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800); }

/* ---- Déclenchement : après l'écran d'accueil, une fois par version ---- */
function gone(i) {
  if (!i || i.hidden || !document.body.contains(i)) return true;
  var s = getComputedStyle(i); if (s.display === "none" || s.visibility === "hidden") return true;
  return /circle\(0/.test(i.style.clipPath || "");
}
function wait() {
  var L = window.L1; if (busy || !L || !L.ok) return;
  if (seen()) return;
  var intro = $("intro"), app = $("app");
  var ready = $("sx-feed") && app && !app.hidden && gone(intro);
  if (!ready) { if (++tries < 240) setTimeout(wait, 500); return; }
  busy = true; setTimeout(splash, 600);
}
window.L1_TOUR = function () { busy = true; splash(); };
window.addEventListener("l1:render", function () { tries = 0; setTimeout(wait, 800); });
})();
