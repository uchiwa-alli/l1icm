/* Thème de Noël : neige, guirlande, bonnet et compte à rebours. Actif du 1er décembre au 6 janvier, puis disparaît tout seul. */
(function () {
  "use strict";
  var now = new Date(), mois = now.getMonth();
  if (!(mois === 11 || (mois === 0 && now.getDate() <= 6))) return;
  function lire() { try { return localStorage.getItem("l1_noel") !== "off"; } catch (e) { return true; } }
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, actif = lire();
  var d = document, root = d.documentElement;
  var st = d.createElement("style");
  st.textContent =
    "html.noel .hhero{background:linear-gradient(150deg,#7a0b17,#b3141f 55%,#0f5132)!important;position:relative;overflow:hidden}" +
    "html.noel .hhero:after{content:'🎄';position:absolute;right:10px;bottom:-6px;font-size:64px;opacity:.35;pointer-events:none}" +
    "html.noel .hhero h1:after{content:' 🎅'}" +
    "#gui{position:fixed;left:0;right:0;top:env(safe-area-inset-top,0px);height:22px;display:flex;justify-content:space-around;pointer-events:none;z-index:70;border-top:2px solid #14532d}" +
    "#gui i{width:9px;height:14px;border-radius:50% 50% 50% 50%/40% 40% 60% 60%;margin-top:1px;animation:clig 1.6s infinite}" +
    "@keyframes clig{50%{opacity:.3}}" +
    "#neige{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:69}" +
    "#noelbtn{position:fixed;left:14px;bottom:calc(84px + env(safe-area-inset-bottom,0px));width:44px;height:44px;border-radius:50%;border:0;background:#b3141f;color:#fff;font-size:20px;z-index:40;box-shadow:0 6px 18px rgba(0,0,0,.3)}" +
    ".jn{margin:10px 0 0;font-weight:700}html:not(.noel) .jn,html:not(.noel) #gui,html:not(.noel) #neige{display:none}" +
    "body:has(.nv) #gui,body:has(.nv) #neige{display:none}" + (calme ? "#gui i{animation:none}" : "");
  d.head.appendChild(st);

  var gui = d.createElement("div"); gui.id = "gui"; gui.setAttribute("aria-hidden", "true");
  var couleurs = ["#ef4444", "#facc15", "#22c55e", "#3b82f6"];
  for (var i = 0; i < 16; i++) { var a = d.createElement("i"); a.style.background = a.style.color = couleurs[i % 4]; a.style.boxShadow = "0 0 8px " + couleurs[i % 4]; a.style.animationDelay = (i % 4) * 0.4 + "s"; gui.appendChild(a); }
  var cv = d.createElement("canvas"); cv.id = "neige"; cv.setAttribute("aria-hidden", "true");
  var btn = d.createElement("button"); btn.id = "noelbtn"; btn.type = "button";
  d.body.append(gui, cv, btn);

  var hero = d.querySelector(".hhero");
  if (hero) {
    var j = Math.round((new Date(now.getFullYear(), 11, 25) - new Date(now.getFullYear(), mois, now.getDate())) / 864e5);
    var p = d.createElement("p"); p.className = "jn";
    p.textContent = mois === 0 ? "✨ Bonne année à toute la classe ! Tratry ny taona vaovao !" : j > 0 ? "🎁 Plus que " + j + " jour" + (j > 1 ? "s" : "") + " avant Noël !" : j === 0 ? "🎄 Joyeux Noël ! Tratry ny Noely !" : "✨ Bonnes fêtes les amis !";
    hero.appendChild(p);
  }

  var cx = cv.getContext("2d"), F = [], W = 0, H = 0, anim = 0;
  function taille() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
  for (var k = 0; k < 70; k++) F.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 3, v: 0.4 + Math.random(), p: Math.random() * 6 });
  function dessine(t) {
    cx.clearRect(0, 0, W, H);
    var sombre = matchMedia("(prefers-color-scheme: dark)").matches;
    cx.fillStyle = sombre ? "rgba(255,255,255,.85)" : "rgba(120,170,230,.75)";
    F.forEach(function (f) {
      f.y += f.v / H; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      cx.beginPath(); cx.arc(f.x * W + Math.sin(t / 900 + f.p) * 14, f.y * H, f.r, 0, 7); cx.fill();
    });
    anim = requestAnimationFrame(dessine);
  }
  function appliquer() {
    root.classList.toggle("noel", actif);
    btn.textContent = actif ? "❄️" : "🎄"; btn.setAttribute("aria-label", actif ? "Désactiver le thème de Noël" : "Activer le thème de Noël");
    cancelAnimationFrame(anim);
    if (actif && !calme) { taille(); anim = requestAnimationFrame(dessine); }
  }
  btn.onclick = function () { actif = !actif; try { localStorage.setItem("l1_noel", actif ? "on" : "off"); } catch (e) {} appliquer(); };
  window.addEventListener("resize", taille);
  appliquer();
})();
