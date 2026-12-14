/* ============================================================
   ACCÈS RESTREINT · L1 EMIT
   on: true  → le site est fermé : seuls l'admin et les N° listés dans « nums » peuvent entrer.
   on: false → le site est rouvert à tout le monde (c'est la seule ligne à changer).
   Tout le texte de l'annonce se modifie ici.
   ============================================================ */
window.ACCES_RESTREINT = {
  on: true,
  nums: [194, 183],   /* 194 = RALAIARISOA Jems Alli Figaël · 183 = RAKOTOFALIARISOA Valisoa Cathia Andrée ; l'admin est reconnu par son compte */
  titre: "Petite pause, les amis 😴",
  intro: [
    "Salut, c’est Alli ! J’ai fermé le site un petit moment.",
    "Vous n’étiez pas beaucoup à l’utiliser, alors je veux le rendre vraiment utile. Dis-moi ce qui te manque !"
  ],
  etapes: [
    { t: "Constat", d: "Pas grand monde dessus" },
    { t: "Réflexion", d: "On l’améliore avec vos idées" },
    { t: "Relance", d: "Ça revient en mieux 🚀" }
  ],
  etape: 1,      /* 0 = constat · 1 = réflexion (en cours) · 2 = relance */
  merci: "Merci de patienter. Viens me voir en vrai, je ne mords pas 😄",
  signature: "Alli · ALLI.DEV",
  contact: { texte: "Écrire à Alli", lien: "https://www.facebook.com/profile.php?id=61593380452057" }   /* ex. lien Messenger : https://m.me/… (vide = bouton caché) */
};
