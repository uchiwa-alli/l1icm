/* ============================================================
   ACCÈS RESTREINT · L1 EMIT
   on: true  → le site est fermé : seuls l'admin et les N° listés dans « nums » peuvent entrer.
   on: false → le site est rouvert à tout le monde (c'est la seule ligne à changer).
   Tout le texte de l'annonce se modifie ici.
   ============================================================ */
window.ACCES_RESTREINT = {
  on: true,
  nums: [194, 183],   /* 194 = RALAIARISOA Jems Alli Figaël · 183 = RAKOTOFALIARISOA Valisoa Cathia Andrée ; l'admin est reconnu par son compte */
  titre: "Accès temporairement suspendu",
  intro: [
    "La plateforme L1 EMIT est actuellement fermée à l’ensemble des étudiants.",
    "Elle compte à ce jour peu d’utilisateurs actifs : son maintien en l’état n’est pas justifié pour le moment."
  ],
  etapes: [
    { t: "Constat", d: "Peu d’utilisateurs actifs" },
    { t: "Réflexion", d: "Repenser le service avec les étudiants" },
    { t: "Relance", d: "Une version plus utile et plus largement adoptée" }
  ],
  etape: 1,      /* 0 = constat · 1 = réflexion (en cours) · 2 = relance */
  merci: "Merci de votre compréhension.",
  signature: "L’équipe L1 EMIT · ALLI.DEV",
  contact: { texte: "Nous contacter", lien: "" }   /* ex. lien Messenger : https://m.me/… (vide = bouton caché) */
};
