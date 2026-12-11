/* ============================================================
   ACCÈS RESTREINT · L1 ICM
   on: true  → le site est fermé : seuls l'admin et les N° listés dans « nums » peuvent entrer.
   on: false → le site est rouvert à tout le monde (c'est la seule ligne à changer).
   Les autres visiteurs voient l'annonce ci-dessous.
   ============================================================ */
window.ACCES_RESTREINT = {
  on: true,
  nums: [194],   /* N° 194 = RALAIARISOA Jems Alli Figaël ; l'admin est reconnu par son compte */
  titre: "Accès temporairement suspendu",
  texte: [
    "La plateforme L1 ICM est actuellement fermée à l’ensemble des étudiants.",
    "Elle compte à ce jour peu d’utilisateurs actifs : son maintien en l’état n’est pas justifié pour le moment.",
    "L’accès est suspendu le temps de repenser le service avec les étudiants, afin de le relancer sous une forme plus utile et plus largement adoptée.",
    "Merci de votre compréhension."
  ],
  signature: "L’équipe L1 ICM · ALLI.DEV"
};
