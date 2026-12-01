/* =====================================================================
   ACADÉMIE · banque de questions par matière et par chapitre
   Construite à partir des PDF du dossier « cours ».

   Chaque question s'écrit avec  Qz("Question ?", "Explication", "Bonne réponse", "Faux 1", "Faux 2", "Faux 3")
   (la bonne réponse est TOUJOURS la 3e information ; le site mélange l'ordre à l'affichage).

   Pour ajouter une matière : copie un bloc { id, nom, ... } dans « matieres ».
   Pour ajouter un chapitre : copie un bloc { id, titre, fichier, qs: [ ... ] } dans « chapitres ».
   Un chapitre doit avoir au moins 8 questions.
   ===================================================================== */
var ACADEMIE = (function () {
function Qz(t, e, ok, f1, f2, f3) { return { q: t, o: [ok, f1, f2, f3], a: 0, e: e }; }
return {
  matieres: [

    /* ------------------------------------------------------------ IM */
    { id: "im", nom: "IM · Introduction au multimédia", prof: "Mme Sylvie", emoji: "🎬", chapitres: [

      { id: "im1", titre: "Chapitre 1 · Introduction", fichier: "cours/IM-chapitre-1-introduction.pdf", qs: [
        Qz("Quels sont les 4 objets multimédia de base ?", "Le cours cite : le texte, l’image, le son et la séquence vidéo.", "Texte, image, son, séquence vidéo", "Texte, tableau, graphique, e-mail", "Image, logiciel, réseau, son", "Son, vidéo, réseau, normes"),
        Qz("Qu’est-ce qu’un objet multimédia composite ?", "C’est l’intégration de plusieurs objets multimédia de base dans un seul objet.", "L’intégration de plusieurs objets multimédia de base", "Un objet qui ne contient que du texte", "Un fichier compressé", "Un objet sans son"),
        Qz("Un document multimédia est un document interactif qui comprend…", "Il faut au moins deux signaux de types différents (texte, son, image, vidéo).", "Au moins deux signaux de type différent", "Au moins un seul signal", "Exactement trois signaux", "Uniquement des images"),
        Qz("Lequel n’est PAS un acteur technologique du document multimédia ?", "Les 4 acteurs : les signaux multimédia, les réseaux de télécommunication, l’informatique et la normalisation.", "Le papier", "Les réseaux de télécommunication", "L’informatique", "La normalisation"),
        Qz("Quel réseau est le plus utilisé et le plus vaste pour transmettre des données multimédia ?", "L’Internet est le réseau le plus utilisé et le plus vaste.", "L’Internet", "Le réseau téléphonique", "La télédiffusion", "Le réseau de télédistribution"),
        Qz("À quoi servent les normes (standards) ?", "Un échange d’information n’est possible que s’il existe un « langage » commun : les normes.", "À offrir un langage commun pour échanger l’information", "À ralentir les échanges", "À remplacer les logiciels", "À compresser les fichiers"),
        Qz("Quels exemples de normes le cours cite-t-il ?", "Le cours cite le format A4, les familles H32x, HTML/XML, MPEG et les numéros ISBN.", "HTML, XML, MPEG, ISBN", "Word, Excel, Paint", "Wi-Fi, USB, HDMI", "Facebook, Google, YouTube"),
        Qz("Laquelle est une application PROFESSIONNELLE du multimédia ?", "Professionnel : formation à distance, visioconférence, commerce électronique, réservation en ligne.", "La visioconférence", "Le livre électronique de loisir", "La télévision", "L’encyclopédie électronique"),
        Qz("Pourquoi la vidéo devrait-elle être vue comme un objet composite ?", "Elle associe des images animées et du son.", "Elle associe des images animées et du son", "Elle est trop lourde", "Elle se lit sur écran", "Elle est toujours numérique"),
        Qz("Quels traitements appliquer à l’image et à la vidéo avant diffusion ?", "Le tableau du cours indique : numérisation, amélioration, codage.", "Numérisation, amélioration, codage", "Impression, reliure, envoi", "Saisie, recherche, dessin", "Filtrage uniquement")
      ] },

      { id: "im2", titre: "Chapitre 2 · Création d’un objet multimédia", fichier: "cours/IM-chapitre-2-creation-objet.pdf", qs: [
        Qz("La création d’un objet multimédia nécessite au moins…", "Un dispositif d’acquisition pour le créer et un dispositif de restitution pour le rendre accessible.", "Un dispositif d’acquisition et un dispositif de restitution", "Un logiciel et une imprimante", "Un scanner et un écran", "Un réseau et un serveur"),
        Qz("Quel est le dispositif d’acquisition du son ?", "Le son s’acquiert avec un microphone et se restitue avec un haut-parleur.", "Le microphone", "Le haut-parleur", "L’écran", "L’imprimante"),
        Qz("Quel est le dispositif de restitution du son ?", "Le haut-parleur rend le son accessible à l’utilisateur.", "Le haut-parleur", "Le clavier", "Le scanner", "La webcam"),
        Qz("Quel dispositif permet d’acquérir une image ?", "Image : scanner, appareil photo… Texte : clavier. Vidéo : caméra, webcam.", "Un scanner ou un appareil photo", "Le clavier", "Le microphone", "Le haut-parleur"),
        Qz("Qu’est-ce qu’une chaîne de traitements multimédia ?", "C’est l’ensemble des traitements et modifications possibles sur un objet entre l’acquisition et la restitution.", "L’ensemble des traitements possibles entre l’acquisition et la restitution", "Un réseau d’ordinateurs", "Un type de fichier", "Une marque de logiciel"),
        Qz("Que sont les « données encodées » ?", "Ce sont les données enregistrées depuis le dispositif d’acquisition, sans traitement.", "L’information enregistrée depuis l’acquisition, sans traitement", "Des données déjà compressées", "Des données supprimées", "Des données imprimées"),
        Qz("Que permet le logiciel d’édition ?", "Il lit un fichier, permet de le modifier et de l’enregistrer sous un nouveau fichier.", "Lire un fichier, le modifier et l’enregistrer en nouveau fichier", "Seulement lire le fichier final", "Fabriquer le matériel", "Brancher un microphone"),
        Qz("Quels sont les objectifs de la compression et/ou du recodage ?", "Recoder dans des formats adaptés aux logiciels, et réduire la taille du fichier.", "Recoder dans des formats adaptés et réduire la taille", "Rendre le fichier illisible", "Augmenter la taille des fichiers", "Supprimer l’objet"),
        Qz("À quoi sert le logiciel de rendu ?", "Il lit le fichier final et rend l’objet accessible à l’utilisateur (ex. Winamp pour le son).", "À lire le fichier final et le rendre accessible", "À modifier le fichier", "À acquérir l’information", "À compresser le son"),
        Qz("Quel est un exemple de recodage cité dans le cours ?", "Exemples : .wav vers .mp3 pour le son, .txt vers .html pour le texte.", "Un fichier .wav vers un fichier .mp3", "Papier vers carton", "Texte vers son", "Photo vers vidéo"),
        Qz("Quel est un dispositif de restitution d’une vidéo ?", "Vidéo : écran, haut-parleur, vidéoprojecteur… La caméra et la webcam servent à l’acquisition.", "Le vidéoprojecteur", "La webcam", "Le clavier", "La caméra")
      ] },

      { id: "im3", titre: "Chapitre 3 · Le texte et le codage", fichier: "cours/IM-chapitre-3-texte.pdf", qs: [
        Qz("Quelle est l’unité de base du stockage de l’information ?", "Le bit ne stocke que 1 ou 0.", "Le bit", "L’octet", "Le pixel", "Le mégaoctet"),
        Qz("Un bit peut stocker…", "Une information très simple : 1 ou 0 (vrai/faux, oui/non).", "Soit 1, soit 0", "Une valeur parmi 256", "Un caractère accentué", "Un mot entier"),
        Qz("1 octet vaut…", "Un octet est un paquet de 8 bits.", "8 bits", "4 bits", "16 bits", "10 bits"),
        Qz("1 Ko vaut…", "1 Ko = 2^10 octets = 1024 octets.", "1024 octets", "1000 octets", "2048 octets", "100 octets"),
        Qz("1 Mo vaut…", "1 Mo = 2^20 octets = 1024 Ko = 1 048 576 octets.", "1024 Ko", "1000 Ko", "1024 octets", "2^30 octets"),
        Qz("Quels symboles utilise la base binaire ?", "Le binaire n’utilise que 0 et 1.", "0 et 1", "0 à 9", "0 à 7", "0 à 9 et A à F"),
        Qz("Quels symboles utilise la base hexadécimale ?", "Hexadécimal : 0 à 9, puis A, B, C, D, E et F.", "0 à 9 puis A à F", "0 et 1", "0 à 7", "A à Z"),
        Qz("(19) en décimal s’écrit en binaire…", "19 = 16 + 2 + 1 = 1×2⁴ + 0×2³ + 0×2² + 1×2¹ + 1×2⁰ = 10011.", "10011", "11001", "10101", "11100"),
        Qz("(10111111) en binaire vaut en décimal…", "128 + 32 + 16 + 8 + 4 + 2 + 1 = 191.", "191", "127", "255", "183"),
        Qz("Le code ASCII standard est codé sur…", "7 bits, donc 128 éléments codés.", "7 bits", "8 bits", "16 bits", "32 bits"),
        Qz("Quelle limite du code ASCII le cours mentionne-t-il ?", "Il n’a aucun caractère accentué : il a été conçu pour l’anglais.", "Il n’a aucun caractère accentué (conçu pour l’anglais)", "Il ne code pas les chiffres", "Il ne code que des majuscules", "Il est trop récent"),
        Qz("Quel est le code ASCII décimal de la lettre « M » ?", "Dans l’annexe : M = 77 = 01001101 en binaire = 4D en hexadécimal.", "77", "65", "97", "109")
      ] },

      { id: "im4", titre: "Chapitre 4 · L’image", fichier: "cours/IM-chapitre-4-image.pdf", qs: [
        Qz("Qu’est-ce qu’un pixel ?", "Le pixel est l’unité de base, le plus petit élément d’une image numérique.", "Le plus petit élément d’une image numérique", "Une unité de mesure du son", "Un format de fichier", "Un type de compression"),
        Qz("Quels sont les deux types d’images numériques ?", "Image matricielle (pixels) et image vectorielle (formes géométriques).", "Matricielle et vectorielle", "Binaire et indexée", "Fixe et animée", "JPG et PNG"),
        Qz("Quel est l’avantage de l’image vectorielle ?", "Elle occupe peu de place et se redimensionne sans perte de qualité.", "Elle se redimensionne sans perte de qualité", "Elle est formée de pixels", "Elle est toujours très lourde", "Elle dépend de la résolution"),
        Qz("Combien de bits par pixel pour une image binaire (noir et blanc) ?", "Un seul bit suffit : 1 = blanc, 0 = noir.", "1 bit", "2 bits", "8 bits", "24 bits"),
        Qz("Une image en niveaux de gris est codée sur…", "8 bits par pixel, soit 256 nuances de gris.", "8 bits (256 nuances)", "1 bit (2 nuances)", "16 bits (65 536 nuances)", "24 bits (16 millions)"),
        Qz("Une image « vrai couleur » combine les couches…", "Rouge, Vert et Bleu, avec 256 nuances chacune.", "Rouge, Vert, Bleu", "Cyan, Magenta, Jaune", "Noir, Blanc, Gris", "Rouge, Jaune, Bleu"),
        Qz("Combien de couleurs possibles en RVB (256 × 256 × 256) ?", "256 × 256 × 256 = environ 16 millions de possibilités.", "Environ 16 millions", "Environ 65 000", "256", "Environ 1 million"),
        Qz("À quoi sert la 4e composante parfois ajoutée en vrai couleur ?", "Elle exprime la transparence du point : on passe à 4 octets par point.", "La transparence", "La luminosité", "Le son", "La netteté"),
        Qz("Taille d’une image 640 × 480 en niveaux de gris (8 bits) ?", "640 × 480 × 8 / 8 = 307 200 octets.", "307 200 octets", "921 600 octets", "640 octets", "38 400 octets"),
        Qz("La résolution spatiale s’exprime en…", "En pixels par pouce (ppp, ou dpi en anglais).", "Pixels par pouce (ppp / dpi)", "Décibels", "Hertz", "Bits par seconde"),
        Qz("Quel format utilise une compression SANS perte ?", "Le cours cite le format PNG comme exemple de compression sans perte.", "PNG", "JPEG", "MPEG", "MP3"),
        Qz("Quel format est une compression AVEC perte, adapté aux photos ?", "JPEG est une compression destructive : plus on compresse, plus l’image se dégrade.", "JPEG", "PNG", "GIF", "TIFF"),
        Qz("Quel format sert aux logos et gère l’animation avec 256 couleurs ?", "GIF : 256 couleurs (palette), animation et transparence.", "GIF", "BMP", "JPEG", "TIFF"),
        Qz("Dans une image en couleur indexée, chaque pixel contient…", "Un indice qui pointe vers une couleur précise de la palette.", "Un indice qui pointe vers une couleur de la palette", "Ses trois valeurs RVB", "Un nombre de bits", "Un son")
      ] },

      { id: "im5", titre: "Chapitre 5 · Le son", fichier: "cours/IM-chapitre-5-son.pdf", qs: [
        Qz("Dans quel milieu le son ne peut-il PAS se propager ?", "Il faut un milieu élastique (air, eau, solides). Dans le vide, il n’y a aucun support.", "Le vide", "L’eau", "L’air", "Les matériaux solides"),
        Qz("Quelles sont les 3 actions mises en jeu pour un son ?", "Émission, propagation et réception.", "Émission, propagation, réception", "Saisie, rendu, impression", "Capture, filtre, export", "Codage, décodage, lecture"),
        Qz("L’amplitude (volume sonore) se mesure en…", "En décibels (dB). 0 dB est le seuil d’audibilité.", "Décibels (dB)", "Hertz", "Pixels", "Octets"),
        Qz("Plus la fréquence est élevée, plus le son est…", "Fréquence élevée = son aigu ; fréquence basse = son grave. Elle se mesure en Hz.", "Aigu", "Grave", "Faible", "Lent"),
        Qz("Quel composant convertit le signal analogique en numérique ?", "C’est la carte son, avec ses convertisseurs analogique/numérique.", "La carte son", "Le haut-parleur", "L’écran", "Le clavier"),
        Qz("Quelles sont les 3 étapes de la numérisation du son ?", "Échantillonnage, quantification, codage.", "Échantillonnage, quantification, codage", "Filtrage, compression, lecture", "Émission, propagation, réception", "Capture, édition, rendu"),
        Qz("Quelle fréquence d’échantillonnage correspond à la qualité CD ?", "44 100 Hz = qualité CD. 8 000 Hz = téléphone, 22 050 Hz = radio FM, 48 000 Hz = DVD.", "44 100 Hz", "8 000 Hz", "22 050 Hz", "192 000 Hz"),
        Qz("Combien de valeurs possibles avec une quantification sur 8 bits ?", "2^8 = 256 valeurs possibles.", "256", "8", "64", "65 536"),
        Qz("Plus le nombre de bits de quantification est élevé…", "Plus il y a de paliers, plus l’erreur de quantification est faible.", "Plus l’erreur de quantification est faible", "Plus l’erreur est forte", "Plus le son est grave", "Plus le fichier est petit"),
        Qz("Taille d’un fichier audio non compressé =", "Taux d’échantillonnage × nombre de bits × nombre de secondes × nombre de voies.", "Taux d’échantillonnage × bits × secondes × voies", "Fréquence × amplitude", "Bits ÷ secondes", "Voies + secondes"),
        Qz("Combien de canaux dans le format 5.1 ?", "FL, C, FR, SL, SR et LFE (caisson de grave) = 6 canaux.", "6", "5", "4", "2"),
        Qz("Quel format audio est compressé AVEC perte et très répandu ?", "Le MP3 est le format le plus connu de compression avec perte.", "MP3", "WAV", "AIFF", "FLAC"),
        Qz("Quel format audio compresse SANS perte ?", "FLAC (Free Lossless Audio Codec) est le plus utilisé en compression sans perte.", "FLAC", "MP3", "WMA", "AAC")
      ] },

      { id: "im6", titre: "Chapitre 6 · La vidéo", fichier: "cours/IM-chapitre-6-video.pdf", qs: [
        Qz("Quels sont les deux aspects de l’information optique ?", "La couleur (chrominance) et la lumière (luminance).", "Chrominance (couleur) et luminance (lumière)", "Amplitude et fréquence", "Pixel et octet", "Débit et bande passante"),
        Qz("Qu’est-ce qu’une vidéo ?", "Une succession d’images affichées selon une certaine cadence (fréquence).", "Une succession d’images affichées à une certaine fréquence", "Une image unique", "Un son numérisé", "Un texte animé"),
        Qz("Combien d’images par seconde pour un film au cinéma ?", "24 images/s au cinéma, environ 20 comme seuil d’animation, 29 ou 30 à la télévision.", "24", "20", "30", "60"),
        Qz("Quel est le seuil inférieur pour percevoir une animation ?", "Environ 20 images par seconde.", "Environ 20 images/s", "Environ 5 images/s", "Environ 60 images/s", "Environ 100 images/s"),
        Qz("Un point coloré RVB représente combien de bits ?", "8 bits par couche × 3 = 24 bits, soit environ 16 millions de nuances.", "24 bits", "8 bits", "16 bits", "32 bits"),
        Qz("Dans le format YUV, que représente Y ?", "Y est la luminance. Le vert est recomposé à partir des trois signaux.", "La luminance", "Le vert", "La chrominance rouge", "La transparence"),
        Qz("Quelles sont les 3 normes de la vidéo analogique ?", "NTSC, PAL et SECAM.", "NTSC, PAL, SECAM", "MP4, AVI, MOV", "JPEG, PNG, GIF", "USB, HDMI, VGA"),
        Qz("Combien de lignes et d’images/s pour le PAL ?", "PAL : 625 lignes, 25 images. NTSC : 525 lignes, 29,97 images.", "625 lignes, 25 images", "525 lignes, 29,97 images", "625 lignes, 30 images", "525 lignes, 25 images"),
        Qz("Quel format analogique utilise un seul fil et dégrade la qualité ?", "Le format composite combine luminance et chrominance sur un seul fil, ce qui diminue la qualité.", "Le format composite", "Le format composante", "Le format S-Vidéo", "Le format numérique"),
        Qz("Quel format analogique garantit la meilleure qualité ?", "Le format composante utilise 3 fils (1 luminance, 2 chrominance) pour les équipements professionnels.", "Le format composante (3 fils)", "Le format composite", "Le format S-Vidéo", "Le format VHS"),
        Qz("Comment se calcule le débit d’une vidéo ?", "Débit = taille d’une image × nombre d’images par seconde.", "Taille d’une image × nombre d’images par seconde", "Durée ÷ taille", "Nombre de pixels seulement", "Fréquence du son"),
        Qz("Débit d’une image 24 bits de 640×480 à 30 images/s ?", "Selon le cours : 900 Ko × 30 = 27 Mo/s.", "Environ 27 Mo/s", "Environ 2,7 Mo/s", "Environ 270 Mo/s", "Environ 27 Ko/s"),
        Qz("Que signifie CoDec ?", "CoDec = COmpression / DECompression : des algorithmes qui réduisent le flux de données vidéo.", "COmpression / DECompression", "Code Décimal", "Couleur Directe", "Contrôle Décodé"),
        Qz("Quel format vidéo est très compressé, standardisé et accepté partout ?", ".mp4 (MPEG-4) : forte compression, standardisé, accepté partout.", ".mp4", ".mov", ".avi", ".vob")
      ] }
    ] },

    /* -------------------------------------------------------- MAC OS */
    { id: "mac", nom: "MAC OS · Systèmes d’exploitation", prof: "Mme Sylvie", emoji: "🍎", chapitres: [

      { id: "mac1", titre: "Partie 1 · Introduction aux systèmes d’exploitation", fichier: "cours/SE-MacOS.pdf", qs: [
        Qz("Un système d’exploitation fait la liaison entre…", "Il relie les ressources matérielles de l’ordinateur et les applications de l’utilisateur.", "Le matériel et les applications de l’utilisateur", "L’écran et le clavier", "Internet et le téléphone", "Le disque dur et l’imprimante uniquement"),
        Qz("Quels éléments composent typiquement un SE ?", "Noyau, bibliothèques dynamiques, outils système, programmes applicatifs de base.", "Noyau, bibliothèques dynamiques, outils système, programmes de base", "Écran, clavier, souris", "Dock, Finder, Corbeille", "Texte, image, son"),
        Qz("Que gère le noyau ?", "Le noyau gère les périphériques (pilotes), les processus, les fichiers et les protocoles réseau.", "Les périphériques, les processus, les fichiers, les protocoles réseau", "Seulement l’écran", "Seulement Internet", "Le design des icônes"),
        Qz("Quel SE a été conçu en 1974 par Gary Kildall ?", "CP/M a été conçu pour Intel, pour le processeur 8080.", "CP/M", "MS-DOS", "Windows", "Macintosh"),
        Qz("MS-DOS est lié à quelle machine, en 1980 ?", "En 1980, IBM propose l’IBM PC ; Microsoft fournit PC-DOS / MS-DOS.", "L’IBM PC", "Le Macintosh", "L’iMac", "Le Xerox"),
        Qz("En quelle année le Macintosh est-il sorti ?", "Le Mac est sorti en 1984, directement avec une interface graphique.", "1984", "1974", "1980", "1990"),
        Qz("Pourquoi le Mac a-t-il séduit ?", "Il avait une interface graphique avec fenêtres et souris, très conviviale pour les novices.", "Interface graphique conviviale avec fenêtres et souris", "Il fonctionnait sans écran", "Il n’utilisait que le clavier", "Il était réservé aux informaticiens"),
        Qz("Quels logiciels étaient fournis avec le Mac ?", "MacPaint et MacWrite, déjà orientés vers le graphisme.", "MacPaint et MacWrite", "Word et Excel", "Photoshop et Illustrator", "iTunes et Safari"),
        Qz("À quoi servent les outils système ?", "Ils permettent de configurer le système et de passer le relais aux applications.", "À configurer le système", "À graver des CD uniquement", "À dessiner", "À jouer de la musique"),
        Qz("Windows est le successeur de…", "Windows succède à MS-DOS, influencé par le succès du Macintosh.", "MS-DOS", "CP/M", "Unix", "MacOS")
      ] },

      { id: "mac2", titre: "Partie 2 · Dock, Finder et fichiers", fichier: "cours/SE-MacOS.pdf", qs: [
        Qz("Où se trouve généralement le Dock ?", "Le Dock est un plateau situé le plus souvent en bas de l’écran.", "En bas de l’écran", "En haut de l’écran", "Dans la corbeille", "Dans chaque fenêtre"),
        Qz("Que signifie le petit halo bleu sous une icône du Dock ?", "Il indique que l’application est en cours d’exécution.", "L’application est en cours d’exécution", "L’application est supprimée", "Le fichier est protégé", "La batterie est faible"),
        Qz("Quelle est l’application de gestion des fichiers de MacOS ?", "Le Finder, équivalent de l’Explorer de Windows.", "Le Finder", "Explorer", "Dashboard", "Exposé"),
        Qz("Que dit le cours du Finder ?", "On ne peut pas le quitter par les moyens conventionnels : il est toujours dans le Dock.", "On ne peut pas le quitter par les moyens conventionnels", "Il se quitte avec ⌘Q", "Il disparaît du Dock", "Il se ferme avec F10"),
        Qz("Comment s’appelle un répertoire sous MacOS ?", "Sous MacOS, un répertoire s’appelle un dossier.", "Un dossier", "Une pile", "Un volume", "Un widget"),
        Qz("Comment faire une sélection discontinue de fichiers ?", "En pressant Commande (⌘). Majuscule (⇧) sert à sélectionner une plage.", "Avec Commande (⌘)", "Avec Majuscule (⇧)", "Avec Option (⌥)", "Avec Control (⌃)"),
        Qz("Pour renommer un fichier sélectionné, on appuie sur…", "Sur Entrée ; sous Windows, cela aurait ouvert le fichier.", "Entrée", "Suppr", "Espace", "F2"),
        Qz("Quels sont les 4 modes de visualisation du Finder ?", "Icônes, liste, colonnes et coverflow (couvertures).", "Icônes, liste, colonnes, coverflow", "Grand, moyen, petit, mini", "Texte, image, son, vidéo", "Dock, pile, barre, menu"),
        Qz("Déplacer un fichier en maintenant Option (⌥) permet de…", "Créer une copie au lieu de déplacer le fichier.", "Créer une copie au lieu de le déplacer", "Le supprimer", "Le renommer", "Le verrouiller"),
        Qz("Quel raccourci place un fichier dans la corbeille ?", "Commande-Retour arrière (⌘⌫).", "⌘⌫ (Commande-Retour arrière)", "⌘N", "⌘S", "⌘E"),
        Qz("Quand la corbeille se transforme-t-elle en symbole d’éjection ?", "Quand on déplace un volume (comme une clé USB) à la souris.", "Quand on déplace un volume (clé USB) à la souris", "Quand elle est pleine", "Quand on appuie sur F12", "Quand on éteint le Mac"),
        Qz("Quel fichier invisible mémorise la vue d’un dossier ?", "Le fichier .DS Store : le supprimer réinitialise seulement la vue.", ".DS Store", ".exe", ".doc", ".mov")
      ] },

      { id: "mac3", titre: "Partie 3 · Fenêtres, raccourcis et matériel", fichier: "cours/SE-MacOS.pdf", qs: [
        Qz("Où s’affiche la barre de menus de MacOS ?", "En haut de l’écran, en un seul exemplaire, celle de l’application au premier plan.", "En haut de l’écran, partagée par l’application au premier plan", "Dans chaque fenêtre", "Dans le Dock", "Dans la corbeille"),
        Qz("Que contient le menu pomme ?", "Des actions générales de MacOS : À propos de ce Mac, Préférences Système, éteindre…", "Des actions générales de MacOS", "Les actions du document ouvert", "Seulement la corbeille", "Les widgets"),
        Qz("Quel bouton de fenêtre réduit la fenêtre dans le Dock ?", "Rouge = fermer, orange = réduire, vert = agrandir.", "Le bouton orange", "Le bouton rouge", "Le bouton vert", "Le bouton bleu"),
        Qz("Que signifie un point noir dans le bouton rouge « fermer » ?", "Le document n’est pas sauvegardé.", "Le document n’est pas sauvegardé", "Le document est protégé", "L’application plante", "La fenêtre est agrandie"),
        Qz("Quel raccourci capture tout l’écran ?", "⇧⌘3 capture l’écran ; ⇧⌘4 une zone ; ⇧⌘4 puis espace une fenêtre.", "⇧⌘3", "⇧⌘4", "⌘C", "⌘Q"),
        Qz("Quel raccourci capture une zone précise ?", "⇧⌘4 capture une zone que l’on sélectionne.", "⇧⌘4", "⇧⌘3", "⇧⌘5", "⌘Z"),
        Qz("En ajoutant Control (⌃) à un raccourci de capture…", "Aucun fichier n’est créé : l’image va dans le presse-papiers.", "L’image va dans le presse-papiers", "L’image est envoyée par e-mail", "L’image est supprimée", "L’image est imprimée"),
        Qz("Que fait F11 avec Exposé ?", "F11 écarte les fenêtres pour révéler le Bureau. F9 affiche toutes les fenêtres, F10 celles de l’application.", "Il écarte les fenêtres pour révéler le Bureau", "Il affiche toutes les fenêtres", "Il ouvre le Dashboard", "Il quitte l’application"),
        Qz("Qu’est-ce que Dashboard (F12) ?", "Un tableau de bord de mini-applications appelées widgets.", "Un tableau de bord de widgets", "Un gestionnaire de fichiers", "Un lecteur de CD", "Un navigateur web"),
        Qz("Comment faire un clic droit avec une souris à un seul bouton ?", "En maintenant Control (⌃) enfoncée pendant le clic.", "Control (⌃) + clic", "Double-clic", "Option + clic", "Majuscule + clic"),
        Qz("Où trouve-t-on les caractéristiques matérielles du Mac ?", "Menu pomme > À propos de ce Mac > Plus d’infos.", "Menu pomme > À propos de ce Mac > Plus d’infos", "Dock > Corbeille", "Fichier > Nouveau", "F10"),
        Qz("Quel connecteur relie le Mac à un réseau câblé ?", "Le connecteur RJ 45 sert à câbler au réseau.", "Le RJ 45", "L’USB", "Le FireWire", "Le mini jack"),
        Qz("Comment réparer une application qui plante (roue qui tourne) ?", "Menu pomme, puis « Forcer à quitter ».", "Menu pomme > Forcer à quitter", "Débrancher le Mac", "Vider la corbeille", "Appuyer sur F12")
      ] }
    ] },

    /* ------------------------------------------------------------ FA */
    { id: "fa", nom: "FA · Français des affaires", prof: "Dr Fara", emoji: "🎤", chapitres: [

      { id: "fa1", titre: "Chapitre 1 · Technique du discours oral", fichier: "cours/FA-technique-discours-oral.pdf", qs: [
        Qz("Que signifie la méthode PTTOME ?", "Les six questions pour structurer le discours : Public, Thème, Temps, Objectif, Message, Émotion.", "Public, Thème, Temps, Objectif, Message, Émotion", "Plan, Titre, Texte, Objet, Méthode, Exemple", "Préparation, Trac, Technique, Oral, Mémoire, Expression", "Public, Texte, Temps, Opinion, Mot, Écoute"),
        Qz("Dans PTTOME, que représente le « E » ?", "E pour Émotion : la réaction ou les sentiments que l’on veut éveiller chez l’auditoire.", "L’émotion que l’on veut susciter", "L’exemple à citer", "L’expression du visage", "L’échéance du discours"),
        Qz("Quels sont les trois types de discours vus en cours ?", "Le cours distingue le discours informatif, persuasif et divertissant.", "Informatif, persuasif, divertissant", "Écrit, oral, visuel", "Court, moyen, long", "Formel, familier, soutenu"),
        Qz("Lequel est un exemple de discours persuasif ?", "Le discours persuasif cherche à influencer : plaidoyer, discours électoral, pitch.", "Un discours électoral", "Un compte rendu", "Un cours magistral", "Un toast de mariage"),
        Qz("Que signifie structurer son discours avec la pyramide inversée ?", "On commence par l’essentiel (le message clé), puis on entre dans les détails et les compléments.", "Commencer par l’essentiel, puis entrer dans les détails", "Commencer par les exemples et finir par le message", "Lire toutes ses notes à voix haute", "Garder le message clé pour la fin"),
        Qz("Lequel ne fait PAS partie de la règle des 7 C ?", "Les 7 C : clarté, concision, concrétude, correction, cohérence, complétude, courtoisie.", "La créativité", "La clarté", "La concision", "La courtoisie"),
        Qz("Qu’est-ce qui distingue l’appréhension de l’angoisse ?", "La différence entre les deux est une question d’intensité du malaise.", "L’intensité du malaise", "La durée du discours", "Le nombre de personnes", "Le lieu de l’intervention"),
        Qz("Quelles qualités rendent une personne crédible ?", "Une personne crédible inspire confiance grâce à son honnêteté, sa compétence et sa fiabilité.", "L’honnêteté, la compétence et la fiabilité", "La rapidité, l’humour et la force", "Le diplôme, l’âge et la voix", "Les notes, le diaporama et le micro"),
        Qz("Toutes les 5 à 10 minutes, que conseille le cours pour garder l’attention ?", "Relancer l’attention avec une question, un exemple ou un changement de rythme.", "Relancer l’attention (question, exemple, changement de rythme)", "Baisser la voix", "Relire ses notes", "Terminer le discours plus vite"),
        Qz("Que faut-il éviter avec le regard ?", "À éviter : se concentrer sur une seule personne ou fixer un endroit précis (plafond, notes, écran).", "Se concentrer sur une seule personne ou fixer un endroit précis", "Balayer l’ensemble de l’auditoire", "Observer les réactions du public", "Faire des pauses"),
        Qz("Quel est l’exercice express de respiration avant de parler ?", "Inspirer 4 secondes par le ventre, expirer lentement 6 secondes, répéter 5 fois.", "Inspirer 4 s par le ventre, expirer 6 s, répéter 5 fois", "Inspirer 1 s, expirer 1 s, répéter 20 fois", "Retenir son souffle 30 secondes", "Respirer vite par le haut du thorax"),
        Qz("Plus le public est nombreux, comment doit être le débit ?", "Règle d’or : plus le public est nombreux, plus le débit doit être lent et l’articulation claire.", "Plus lent, avec une articulation claire", "Plus rapide", "Identique, sans pause", "Variable, sans silence"),
        Qz("Qui sont les « alliés » dans le public ?", "Les alliés sont les personnes réceptives et bienveillantes : elles sourient, hochent la tête, prennent des notes.", "Les personnes réceptives et bienveillantes", "Les personnes qui critiquent", "Les organisateurs de l’événement", "Les personnes qui regardent leur téléphone"),
        Qz("Que doit-on écrire sur ses notes ?", "Éviter de tout rédiger : on inscrit seulement les éléments clés, les mots essentiels et les grandes lignes.", "Seulement des mots-clés et les grandes lignes", "Tout le discours rédigé", "Uniquement la conclusion", "Les réactions du public"),
        Qz("Que conseille le cours pour faire baisser la tension liée au stress ?", "L’admettre ouvertement, discrètement ou avec humour : l’humour crée un lien avec l’auditoire.", "L’admettre ouvertement, discrètement ou avec humour", "Cacher son stress à tout prix", "S’excuser longuement", "Parler plus vite")
      ] }
    ] },

    /* ------------------------------------------------------------ IOB */
    { id: "iob", nom: "IOB · Initiation à l’outil bureautique", prof: "Mme Hoby", emoji: "📝", chapitres: [

      { id: "iob1", titre: "Chapitre 1 · La bureautique et Word", fichier: "cours/IOB-initiation-outil-bureautique.pdf", qs: [
        Qz("Qu’est-ce que la bureautique ?", "La bureautique regroupe les logiciels qui aident l’entreprise dans la rédaction de documents.", "Un ensemble de logiciels qui aident à rédiger des documents", "Un type de mobilier de bureau", "Un matériel pour imprimer", "Un réseau informatique d’entreprise"),
        Qz("Quel logiciel de la suite Microsoft Office sert à écrire des lettres et des CV ?", "Avec Word, on écrit des lettres et on rédige des CV.", "Word", "Excel", "PowerPoint", "Outlook"),
        Qz("Avec quel logiciel crée-t-on des présentations ?", "PowerPoint sert à créer des présentations.", "PowerPoint", "Word", "Excel", "Paint"),
        Qz("Avec quel logiciel crée-t-on des tableaux de calcul et des graphiques ?", "Excel sert à créer des tableaux de calcul et des graphiques.", "Excel", "Word", "PowerPoint", "Paint"),
        Qz("Que veut dire « inter compatibles » pour les logiciels de bureautique ?", "Par exemple, on peut faire un graphique sur Excel et le mettre sur Word ou PowerPoint.", "On peut utiliser le contenu d’un logiciel dans un autre", "Ils ne fonctionnent que sur le même ordinateur", "Ils sont tous gratuits", "Ils ont tous la même couleur"),
        Qz("Word est un logiciel de…", "Word est un logiciel de traitement de texte.", "Traitement de texte", "Tableur", "Présentation", "Retouche d’images"),
        Qz("Quelles sont les extensions d’un fichier de traitement de texte Word ?", "En général, l’extension est .doc ou .docx.", ".doc ou .docx", ".xls ou .xlsx", ".ppt ou .pptx", ".png ou .jpg"),
        Qz("Que peut-on rédiger avec Word ?", "Word permet d’écrire des lettres, CV, documents, rapports, mémoires, livres…", "Une lettre, un rapport ou un mémoire", "Uniquement des tableaux de calcul", "Une vidéo", "Un fichier audio"),
        Qz("Quelle est la première étape du principe de traitement de texte ?", "On commence par lancer le logiciel d’application, puis on fait la saisie brute.", "Lancer le logiciel d’application", "Faire la mise en forme", "Enregistrer le document", "Effectuer la correction automatique"),
        Qz("Que veut dire « saisie brute » ?", "On saisit le texte au kilomètre, et les retours chariot sont faits automatiquement.", "Taper le texte d’un trait, les retours à la ligne se font automatiquement", "Mettre le texte en gras", "Corriger les fautes d’orthographe", "Choisir la couleur de la page"),
        Qz("Quelles sont les 2 façons de lancer Word données par le cours ?", "Double clic sur le raccourci, ou clic droit / Nouveau / Document Office Word.", "Double clic sur le raccourci, ou clic droit / Nouveau / Document Office Word", "Appuyer sur CTRL + S, ou sur ALT + F4", "Cliquer sur la barre d’état, ou sur le zoom", "Brancher une clé USB, ou redémarrer l’ordinateur")
      ] },

      { id: "iob2", titre: "Chapitre 2 · L’écran de Word et le ruban", fichier: "cours/IOB-initiation-outil-bureautique.pdf", qs: [
        Qz("Quelle partie de l’écran affiche le nom du document (par exemple Document1) ?", "La barre de titre affiche le nom du document et du logiciel.", "La barre de titre", "La barre d’état", "Le ruban", "La barre de défilement"),
        Qz("À quoi sert la barre de défilement ?", "La barre de défilement permet de parcourir le document.", "À parcourir le document", "À enregistrer le fichier", "À changer la couleur du texte", "À fermer Word"),
        Qz("Qu’est-ce que le ruban Office ?", "Le ruban permet d’accéder aux principales fonctionnalités de Word.", "La zone qui donne accès aux principales fonctionnalités de Word", "La zone où l’on rédige le texte", "La barre qui affiche le nombre de mots", "Le bouton qui ferme Word"),
        Qz("Combien d’onglets importants le ruban comporte-t-il, d’après le cours ?", "Le cours explique que le ruban Office est composé de 5 onglets importants.", "5", "3", "8", "12"),
        Qz("Quel onglet permet d’ouvrir, enregistrer et imprimer un document ?", "L’onglet Fichier (ou bouton Office) permet d’ouvrir et d’enregistrer vos documents.", "Fichier", "Accueil", "Insertion", "Références"),
        Qz("Quel onglet sert à mettre en forme le texte (alignement, taille, couleur, police) ?", "L’onglet Accueil permet de mettre en forme vos documents.", "Accueil", "Insertion", "Mise en page", "Références"),
        Qz("Quel onglet permet d’insérer des images, des tableaux, un en-tête ou des numéros de page ?", "L’onglet Insertion permet d’insérer des éléments dans vos documents.", "Insertion", "Accueil", "Mise en page", "Fichier"),
        Qz("Quel onglet gère l’orientation (portrait ou paysage) et les marges ?", "L’onglet Mise en page permet de gérer l’orientation, les marges, les sauts de page, la bordure…", "Mise en page", "Accueil", "Insertion", "Références"),
        Qz("Quel onglet permet d’ajouter une table des matières, une note de bas de page ou une bibliographie ?", "L’onglet Références gère les références du document : table des matières, notes, citations, légendes, bibliographie.", "Références", "Accueil", "Insertion", "Mise en page"),
        Qz("Comment appelle-t-on les ensembles d’icônes qui composent un onglet ?", "Chaque onglet est composé de plusieurs groupes qui rassemblent des fonctions complémentaires.", "Des groupes", "Des tiroirs", "Des fenêtres", "Des dossiers"),
        Qz("Quels groupes composent l’onglet Accueil ?", "L’onglet Accueil contient les groupes Presse-papiers, Police, Paragraphe, Styles et Modification.", "Presse-papiers, Police, Paragraphe, Styles, Modification", "Pages, Tableaux, Illustrations, Liens", "Marges, Orientation, Taille, Colonnes", "Table des matières, Notes, Citations, Légendes"),
        Qz("Comment savoir à quoi sert une icône ?", "On place un bref instant le curseur dessus : une bulle jaune (info-bulle) l’explique.", "Placer le curseur dessus : une info-bulle apparaît", "Fermer puis rouvrir Word", "Appuyer sur la touche Échap", "Redémarrer l’ordinateur")
      ] },

      { id: "iob3", titre: "Chapitre 3 · Zone de rédaction, déplacement et barre d’état", fichier: "cours/IOB-initiation-outil-bureautique.pdf", qs: [
        Qz("Qu’est-ce que la zone de rédaction ?", "C’est l’endroit où s’affiche le document ouvert, et c’est dans cette zone qu’on travaille.", "L’endroit où s’affiche le document et où l’on travaille", "La barre qui contient les onglets", "La zone qui indique la langue", "Le bouton qui ferme Word"),
        Qz("Lequel n’est PAS une façon de se déplacer dans un document ?", "Le cours cite : la roulette de la souris, les flèches du clavier, la barre de défilement, Page Up et Page Down.", "Le bouton Fermeture", "La roulette de la souris", "Les flèches directionnelles du clavier", "Les touches Page Up et Page Down"),
        Qz("À quoi sert principalement la barre d’état ?", "La barre d’état est principalement utilisée pour ajuster le niveau de zoom du document.", "À ajuster le niveau de zoom", "À enregistrer le document", "À écrire le texte", "À ouvrir un nouveau fichier"),
        Qz("Quel bouton de la barre d’état permet d’agrandir l’affichage du document ?", "On clique successivement sur le bouton + pour agrandir, et sur le bouton - pour réduire.", "Le bouton +", "Le bouton -", "Le bouton Fermeture", "Le bouton disquette"),
        Qz("Le réglage du zoom sert à…", "Le zoom est là uniquement pour le confort des yeux lors de la rédaction.", "Mieux voir le document, pour le confort des yeux", "Changer la taille réelle de la page imprimée", "Corriger les fautes", "Changer la langue du document"),
        Qz("Que permet de modifier la barre d’état à propos de la langue ?", "La barre d’état permet de modifier le dictionnaire utilisé pour le document ouvert.", "Le dictionnaire utilisé pour le document", "La couleur du texte", "Le nom du fichier", "La marge de la page"),
        Qz("Quelles statistiques la barre d’état affiche-t-elle ?", "Elle affiche par exemple « Page : 1 sur 2 » et « Mots : 827 ».", "Le numéro de page et le nombre de mots", "Le nom de l’auteur", "La date d’enregistrement", "La taille du fichier"),
        Qz("Si le dictionnaire n’apparaît pas dans la barre d’état, où faut-il cliquer ?", "Onglet Révision, groupe Vérification, puis l’icône Définir la langue.", "Onglet Révision / groupe Vérification / Définir la langue", "Onglet Insertion / groupe Illustrations", "Onglet Fichier / Imprimer", "Onglet Affichage / Zoom")
      ] },

      { id: "iob4", titre: "Chapitre 4 · Enregistrer, corriger et mettre en forme", fichier: "cours/IOB-initiation-outil-bureautique.pdf", qs: [
        Qz("Quel raccourci clavier permet d’enregistrer un document ?", "Le cours donne CTRL + S, ou l’image de la disquette, ou le bouton Office / Enregistrer.", "CTRL + S", "CTRL + C", "CTRL + V", "CTRL + X"),
        Qz("Quelle est l’icône du ruban qui permet d’enregistrer ?", "Le cours cite l’image de la disquette.", "La disquette", "La loupe", "Les ciseaux", "Le pinceau"),
        Qz("Dans quel ordre enregistre-t-on un document dans la fenêtre d’enregistrement ?", "On choisit le lecteur et le dossier, on nomme le fichier, puis on clique sur Enregistrer.", "Choisir le dossier, nommer le fichier, cliquer sur Enregistrer", "Cliquer sur Enregistrer, nommer le fichier, choisir le dossier", "Nommer le fichier, fermer Word, choisir le dossier", "Choisir la couleur, nommer le fichier, imprimer"),
        Qz("Que signifie un mot souligné en rouge ou en vert ?", "Lorsqu’un mot ou une phrase est souligné en vert ou rouge, il est incorrect.", "Le mot ou la phrase est incorrect", "Le mot est en gras", "Le mot est déjà corrigé", "Le mot est un titre"),
        Qz("Comment corrige-t-on un mot souligné ?", "Clic droit sur le mot incorrect, puis on choisit la correction proposée. Sinon, on choisit Ignorer.", "Clic droit sur le mot, puis choisir la correction (ou Ignorer)", "Double clic sur la barre d’état", "Appuyer sur CTRL + S", "Changer l’orientation de la page"),
        Qz("En quoi consiste la mise en forme ?", "C’est modifier la forme du caractère, du mot ou de la phrase : type, taille, couleur, gras, italique, souligné.", "Modifier le type, la taille, la couleur, le gras, l’italique du texte", "Corriger les fautes d’orthographe", "Enregistrer le fichier", "Imprimer le document"),
        Qz("Quelle est la première étape pour mettre un texte en forme ?", "On sélectionne le mot, la phrase ou le paragraphe, puis on clique sur le bouton de mise en forme de l’onglet Accueil.", "Sélectionner le mot, la phrase ou le paragraphe", "Enregistrer le fichier", "Fermer le ruban", "Imprimer le document"),
        Qz("Comment sélectionne-t-on un mot ?", "Pour sélectionner un mot, on fait un double clic dessus.", "Par un double clic sur le mot", "Par un clic droit sur le mot", "En appuyant sur CTRL + S", "En changeant la langue"),
        Qz("Où trouve-t-on le bouton « Taille de police » ?", "Onglet Accueil, groupe Police, bouton Taille de police.", "Onglet Accueil / groupe Police", "Onglet Insertion / groupe Tableaux", "Onglet Mise en page / groupe Marges", "Onglet Références / groupe Notes"),
        Qz("Pourquoi cliquer sur la flèche à droite de l’icône « Couleur de police » ?", "Cette flèche donne accès à l’ensemble des couleurs disponibles.", "Pour accéder à l’ensemble des couleurs disponibles", "Pour enregistrer le texte", "Pour fermer le ruban", "Pour changer la langue")
      ] },

      { id: "iob5", titre: "Chapitre 5 · Copier, couper, rechercher et enregistrer sous", fichier: "cours/IOB-initiation-outil-bureautique.pdf", qs: [
        Qz("Quel raccourci clavier permet de copier ?", "Copier : CTRL + C.", "CTRL + C", "CTRL + V", "CTRL + X", "CTRL + S"),
        Qz("Quel raccourci clavier permet de coller ?", "Coller : CTRL + V.", "CTRL + V", "CTRL + C", "CTRL + X", "CTRL + S"),
        Qz("Quel raccourci clavier permet de couper ?", "Couper : CTRL + X.", "CTRL + X", "CTRL + C", "CTRL + V", "CTRL + S"),
        Qz("Après avoir sélectionné et copié un texte, que fait-on ?", "On clique sur le nouvel emplacement, puis on colle avec le bouton Coller ou CTRL + V.", "On clique sur le nouvel emplacement, puis on colle", "On appuie sur CTRL + X", "On enregistre le document sous un autre nom", "On ferme Word"),
        Qz("Quel principe permet de déplacer un texte ?", "Le principe Couper / Coller sert à déplacer le texte (CTRL + X puis CTRL + V).", "Couper / Coller", "Copier / Enregistrer", "Rechercher / Remplacer", "Zoom avant / Zoom arrière"),
        Qz("Où se trouve le bouton Rechercher ou Remplacer ?", "Onglet Accueil, groupe Modification, bouton Rechercher ou Remplacer.", "Onglet Accueil / groupe Modification", "Onglet Insertion / groupe Pages", "Onglet Fichier / Imprimer", "Onglet Affichage / Zoom"),
        Qz("Quels onglets contient la fenêtre « Rechercher et remplacer » ?", "La fenêtre propose trois onglets : Rechercher, Remplacer et Atteindre.", "Rechercher, Remplacer, Atteindre", "Copier, Couper, Coller", "Ouvrir, Fermer, Imprimer", "Gras, Italique, Souligné"),
        Qz("Quand utilise-t-on « Enregistrer sous » ?", "Enregistrer sous permet de sauvegarder une première fois le fichier : le nommer, choisir son type et son emplacement.", "Pour enregistrer le fichier une première fois (nom, type, emplacement)", "Pour réenregistrer rapidement les modifications", "Pour fermer Word", "Pour imprimer le fichier"),
        Qz("À quoi sert « Enregistrer » ?", "Une fois le fichier enregistré à l’endroit voulu, Enregistrer permet de réenregistrer rapidement les modifications.", "À réenregistrer rapidement les modifications d’un fichier déjà enregistré", "À choisir le type du fichier", "À copier le fichier dans un autre dossier", "À changer la langue du fichier")
      ] }
    ] }
  ]
};
})();
