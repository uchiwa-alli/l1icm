/* Présentation d'ouverture · L1 EMIT · © 2026 Alli · ALLI.DEV
   S'affiche à la première visite (puis reste accessible via PRES.open()). */
(function () {
  var KEY = "l1emit_pres_v1";
  function stats() {
    var el = 0, T = {}, EF = window.EDT_FILIERES || {};
    (window.ROWS_ALL || []).forEach(function (r) { el += r.nums.length; });
    function add(e) { (e || []).forEach(function (s) { String(s[4]).split(" · ").forEach(function (p) { if (!/^Groupe/i.test(p)) T[p] = 1; }); }); }
    if (window.INFOS) add(INFOS.edt);
    Object.keys(EF).forEach(function (f) { Object.keys(EF[f].groupes).forEach(function (g) { add(EF[f].groupes[g].edt); }); });
    return { el: el || 936, ens: Object.keys(T).length || 20 };
  }
  var st = document.createElement("style");
  st.textContent = ".l1pres{position:fixed;inset:0;z-index:1000;color:#fff;background:linear-gradient(160deg,#0b2447,#123B70 45%,#1877F2);display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 18px) 22px calc(env(safe-area-inset-bottom,0px) + 18px);overflow:hidden;font-family:inherit}.l1pres[hidden]{display:none}.l1pres .sl{flex:1;display:none;flex-direction:column;justify-content:center;animation:pri .5s both}.l1pres .sl.on{display:flex}@keyframes pri{from{opacity:0;transform:translateX(28px)}}.l1pres .ic{font-size:64px;margin-bottom:10px}.l1pres h1{font-size:32px;line-height:1.1;margin:0 0 10px}.l1pres p{font-size:17px;line-height:1.45;opacity:.92;margin:0 0 14px}.l1pres .li{display:flex;gap:12px;align-items:center;background:rgba(255,255,255,.12);border-radius:14px;padding:11px 13px;margin-bottom:9px;font-size:16px}.l1pres .li b{font-size:22px}.l1pres .nm{display:flex;gap:10px;margin:8px 0 14px}.l1pres .nm div{flex:1;background:rgba(255,255,255,.14);border-radius:16px;padding:14px 6px;text-align:center;font-size:13px}.l1pres .nm b{display:block;font-size:30px}.l1pres .ft{display:flex;align-items:center;justify-content:space-between;gap:10px}.l1pres .dt{display:flex;gap:6px}.l1pres .dt i{width:8px;height:8px;border-radius:9px;background:rgba(255,255,255,.35);transition:.3s}.l1pres .dt i.on{width:24px;background:#fff}.l1pres button{border:0;font:inherit;font-weight:800;border-radius:99px;padding:12px 20px}.l1pres .sk{background:none;color:#fff;opacity:.75}.l1pres .nx{background:#fff;color:#123B70}.l1pres .go{background:#fff;color:#123B70;font-size:18px;padding:16px;width:100%;margin-top:6px}.l1pres .pg{height:9px;border-radius:9px;background:rgba(255,255,255,.2);overflow:hidden;margin:10px 0 4px}.l1pres .pg i{display:block;height:100%;width:0;background:#2fbf9b;border-radius:9px;animation:prg 2.4s .4s forwards}@keyframes prg{to{width:62%}}";
  document.head.appendChild(st);
  var S = stats(), i = 0;
  var SL = [
    '<div class="ic">🎓</div><h1>L1 EMIT</h1><p>Salut ! Moi c’est Alli 👋 J’ai fait ce site pour nous : ta classe, ta mention et toute l’université au même endroit.</p><p style="font-size:14px;opacity:.75">Fait par un étudiant comme toi. Si tu me croises, viens dire salut 😄</p>',
    '<div class="ic">📱</div><h1>Tout ce qu’il te faut</h1><div class="li"><b>🗓️</b> Ton emploi du temps, à jour</div><div class="li"><b>📚</b> Tes leçons en PDF</div><div class="li"><b>🧠</b> Quiz et Académie pour réviser</div><div class="li"><b>📣</b> Les annonces de ta classe</div>',
    '<div class="ic">🏫</div><h1>Trois mentions, un seul site</h1><div class="nm"><div><b data-cu="' + S.el + '">0</b>étudiants</div><div><b data-cu="3">0</b>mentions</div><div><b data-cu="' + S.ens + '">0</b>enseignants</div></div><p>ICM, AES et DA2I. Chaque étudiant choisit sa mention et ne voit que sa classe.</p>',
    '<div class="ic">🔴</div><h1>Ton planning en direct</h1><p>Le cours en cours, la salle, l’enseignant et le prochain cours, calculés tout seuls à partir de ton emploi du temps.</p><div class="li" style="flex-direction:column;align-items:flex-start"><div><b>Électronique Analogique</b></div><small>📍 B 103 · jusqu’à 10h00</small><div class="pg" style="width:100%"><i></i></div></div>',
    '<div class="ic">🏛️</div><h1>Pensé pour l’université</h1><div class="li"><b>📣</b> Annonces à toute l’université ou à une seule classe</div><div class="li"><b>📝</b> Demandes des étudiants, traitées en un clic</div><div class="li"><b>📊</b> Une vue d’ensemble : effectifs, salles, enseignants</div>',
    '<div class="ic">🔒</div><h1>Sûr et simple</h1><div class="li"><b>✅</b> Inscription réservée aux étudiants de la liste, validée par l’administration</div><div class="li"><b>📲</b> S’installe comme une application</div><div class="li"><b>🌙</b> Mode sombre</div><button class="go" id="prgo">Découvrir le site →</button>'
  ];
  var ov = document.createElement("div"); ov.className = "l1pres"; ov.hidden = true;
  ov.innerHTML = SL.map(function (h) { return '<div class="sl">' + h + "</div>"; }).join("") + '<div class="ft"><button class="sk" id="prsk">Passer</button><div class="dt">' + SL.map(function () { return "<i></i>"; }).join("") + '</div><button class="nx" id="prnx">Suivant</button></div>';
  document.body.appendChild(ov);
  function cu(el) { var to = +el.dataset.cu, t0 = null; (function f(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(performance.now()); }
  function show(n) {
    i = Math.max(0, Math.min(SL.length - 1, n));
    ov.querySelectorAll(".sl").forEach(function (s, k) { s.classList.remove("on"); if (k === i) { void s.offsetWidth; s.classList.add("on"); } });
    ov.querySelectorAll(".dt i").forEach(function (d, k) { d.classList.toggle("on", k === i); });
    ov.querySelectorAll(".sl.on [data-cu]").forEach(cu);
    var last = i === SL.length - 1; ov.querySelector("#prnx").hidden = last; ov.querySelector("#prsk").hidden = last;
  }
  function close() { ov.hidden = true; document.body.style.overflow = ""; try { localStorage.setItem(KEY, "1"); } catch (e) {} }
  ov.querySelector("#prnx").onclick = function () { show(i + 1); };
  ov.querySelector("#prsk").onclick = close; ov.querySelector("#prgo").onclick = close;
  var x0 = null; ov.ontouchstart = function (e) { x0 = e.touches[0].clientX; };
  ov.ontouchend = function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); x0 = null; };
  document.addEventListener("keydown", function (e) { if (ov.hidden) return; if (e.key === "ArrowRight") show(i + 1); if (e.key === "ArrowLeft") show(i - 1); });
  window.PRES = { open: function () { ov.hidden = false; document.body.style.overflow = "hidden"; show(0); } };
  var seen = false; try { seen = !!localStorage.getItem(KEY); } catch (e) {}
  if (window.PRES_ALWAYS || (!seen && !(window.ACCES_RESTREINT && ACCES_RESTREINT.on))) PRES.open();
})();
