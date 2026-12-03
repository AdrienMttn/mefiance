// =====================================================================
//  CONFIGURATION DU JEU
//  C'est le fichier à modifier en premier : réglages, périodes, images.
// =====================================================================

// ---------- Réglages généraux ----------
export const REGLAGES = {
  tuile: 16,             // taille d'une tuile (en pixels du jeu)
  largeurEcran: 480,     // résolution interne du jeu (agrandie à l'écran)
  hauteurEcran: 288,
  vitessePingouin: 90,   // pixels par seconde
  police: "pixel",       // nom de la police chargée dans main.js
  distanceRegard: 3.5,   // distance max (en cases) pour regarder l'image d'une salle
};

// ---------- Les 8 périodes du musée ----------
// Chaque période = une porte dans le hall + une salle d'exposition.
//
//  - debut / fin : les dates affichées sur la porte et dans la salle
//  - couleur     : couleur d'ambiance de la salle (liseré des murs, plaque)
//  - theme       : décor et animations de la salle en 3D
//                  (liste des thèmes dans src/salle3d/themes.js)
//  - images      : l'image exposée dans la salle (une seule par salle).
//                  fichier = chemin de l'image (PNG, JPG, GIF ou WebP)
//                  titre   = texte facultatif, affiché sous l'image vue de près
//
// POUR METTRE VOS IMAGES DÉFINITIVES :
//   1. soit vous remplacez les fichiers du dossier images/<période>/
//      en gardant le même nom (image1.jpg)
//   2. soit vous changez "fichier" ci-dessous pour pointer vers vos images.
// Si une image est introuvable, un visuel temporaire est affiché à sa place.

export const PERIODES = [
  {
    debut: 2006, fin: 2011, couleur: "#d9534f", theme: "laboratoire",
    images: [
      { fichier: "images/2006-2011/image1.jpg" },
    ],
  },
  {
    debut: 2011, fin: 2016, couleur: "#f0883e", theme: "connaissances",
    images: [
      { fichier: "images/2011-2016/image1.jpg" },
    ],
  },
  {
    debut: 2016, fin: 2021, couleur: "#e8c547", theme: "univers",
    images: [
      { fichier: "images/2016-2021/image1.jpg" },
    ],
  },
  {
    debut: 2021, fin: 2026, couleur: "#5cb85c", theme: "energie",
    images: [
      { fichier: "images/2021-2026/image1.jpg" },
    ],
  },
  {
    debut: 2026, fin: 2031, couleur: "#3fb8c4", theme: "stade",
    images: [
      { fichier: "images/2026-2031/image1.jpg" },
    ],
  },
  {
    debut: 2031, fin: 2036, couleur: "#4a7fd6", theme: "antarctique",
    images: [
      { fichier: "images/2031-2036/image1.jpg" },
    ],
  },
  {
    debut: 2036, fin: 2041, couleur: "#8e6bd6", theme: "ocean",
    images: [
      { fichier: "images/2036-2041/image1.jpg" },
    ],
  },
  {
    debut: 2041, fin: 2046, couleur: "#d65fa8", theme: "lune",
    images: [
      { fichier: "images/2041-2046/image1.jpg" },
    ],
  },
];

// Petit utilitaire : "2006 - 2011"
export function libellePeriode(periode) {
  return `${periode.debut} - ${periode.fin}`;
}
