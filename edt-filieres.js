/* ============================================================
   EMPLOIS DU TEMPS · L1 AES et L1 INFORMATIQUE (DA2I) · EMIT Fianarantsoa · 2026-2027
   Même format que l'emploi du temps actuel de L1 ICM :
   [jour, heure début, heure fin, "Matière", "Enseignant", "Salle", "Début le (AAAA-MM-JJ, facultatif)"]
   jour : 1=Lundi 2=Mardi 3=Mercredi 4=Jeudi 5=Vendredi
   « Début le » : avant cette date, le cours affiche un compte à rebours (comme pour GSE en ICM).
   ============================================================ */
var EDT_FILIERES = {

  /* ---------- L1 AES · Mention Management · affiché le 30 novembre 2026 ---------- */
  aes: {
    nom: "L1 AES",
    groupes: {
      A: {
        niveau: "L1 GA", salle: "D 102", affiche: "2026-11-30",
        edt: [
          [1, 14, 17, "Math Appli", "Mme Sylvie", "D 102"],
          [2, 8, 10, "Comptabilité Générale", "Dr Faniry", "D 102"],
          [2, 10, 12, "T.O", "Dr Michaëla", "D 102"],
          [2, 13, 15, "Anglais", "Mr Toky", "D 102"],
          [2, 15, 18, "Math Appli", "Mme Sylvie", "D 102"],
          [3, 7, 10, "T.O", "Dr Michaëla", "D 102"],
          [3, 10, 12, "HFES", "Pr Solange", "D 102"],
          [4, 8, 10, "Organisation d'entreprise", "Dr Fara", "D 102"],
          [4, 10, 12, "Maths Fi", "Dr Tsiferana", "D 102"],
          [4, 15, 17, "Comptabilité Générale", "Dr Faniry", "D 102"],
          [5, 7, 9, "Stat Démo", "Mr Bakari", "D 102"],
          [5, 9, 12, "METU", "Pr Henri", "D 102"],
          [5, 14, 16, "Droit des Affaires · Contrat et propriété intellectuels", "Dr Germain", "D 102"]
        ]
      },
      B: {
        niveau: "L1 GB", salle: "", affiche: "2026-11-30",
        edt: [
          [1, 7, 10, "Math Appli", "Mme Sylvie"],
          [1, 14, 16, "Maths Fi", "Dr Tsiferana"],
          [2, 8, 10, "T.O", "Dr Michaëla"],
          [2, 10, 12, "Comptabilité Générale", "Dr Faniry"],
          [2, 15, 17, "Anglais", "Mr Toky"],
          [3, 7, 9, "HFES", "Pr Solange"],
          [3, 9, 12, "METU", "Pr Henri"],
          [4, 7, 10, "T.O", "Dr Michaëla"],
          [4, 10, 12, "Organisation d'entreprise", "Dr Fara"],
          [4, 13, 15, "Comptabilité Générale", "Dr Faniry"],
          [4, 15, 18, "Math Appli", "Mme Sylvie"],
          [5, 9, 11, "Stat Démo", "Mr Bakari"],
          [5, 16, 18, "Droit des Affaires · Contrat et propriété intellectuels", "Dr Germain"]
        ]
      }
    }
  },

  /* ---------- L1 INFORMATIQUE · Parcours DA2I ---------- */
  info: {
    nom: "L1 Informatique (DA2I)",
    groupes: {
      A: {
        niveau: "L1 A", salle: "B 103", affiche: "2026-11-24",
        edt: [
          [1, 8, 10, "METU", "Dr Brice", "B 103"],
          [1, 14, 16, "OIF-PIX", "Mr Valérien", "B 103"],
          [2, 7, 9, "TBD", "Mme Hoby", "B 103"],
          [2, 14, 16, "Anglais", "Mme Josée", "B 103", "2026-12-01"],
          [3, 7, 10, "Électronique Analogique", "Mme Sylvie", "B 103"],
          [4, 7, 9, "Architecture des Ordinateurs", "Mr Bakari", "B 103"],
          [4, 10, 12, "Électronique Numérique", "Mme Sylvie", "B 103"],
          [5, 8, 10, "Éco Gé", "Dr Tsiferana", "B 103"],
          [5, 14, 17, "Algo", "Pr Rakotonirainy · Mr Hasitiana · Mr Maminiaina", "B 103"]
        ]
      },
      B: {
        niveau: "L1 B", salle: "B 203", affiche: "2026-11-26",
        edt: [
          [1, 16, 18, "OIF-PIX", "Mr Valérien", "B 203"],
          [2, 7, 10, "Électronique Analogique", "Mme Sylvie", "B 203"],
          [2, 16, 18, "Anglais", "Mme Josée", "B 203", "2026-12-01"],
          [3, 10, 12, "Électronique Numérique", "Mme Sylvie", "B 203"],
          [4, 7, 9, "TBD", "Mme Hoby", "B 203"],
          [4, 9, 11, "Architecture des Ordinateurs", "Mr Bakari", "B 203"],
          [4, 14, 17, "Algo", "Pr Rakotonirainy · Mr Hasitiana · Mr Maminiaina", "B 203"],
          [5, 8, 10, "METU", "Dr Brice", "B 203"],
          [5, 10, 12, "Éco Gé", "Dr Tsiferana", "B 203"]
        ]
      }
    }
  }
};
