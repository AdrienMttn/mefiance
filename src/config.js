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
  distanceRegard: 30,    // distance max pour regarder une œuvre (pixels)
  vignetteMax: { largeur: 72, hauteur: 48 },  // taille max d'une image dans son cadre
  grandMax: { largeur: 400, hauteur: 200 },   // taille max quand on la regarde de près
};

// ---------- Les 8 périodes du musée ----------
// Chaque période = une porte dans le hall + une salle d'exposition.
//
//  - debut / fin : les dates affichées sur la porte et dans la salle
//  - couleur     : couleur d'ambiance de la salle (bandeau, plaque, sol)
//  - images      : la liste des œuvres exposées dans la salle.
//                  fichier = chemin de l'image (PNG, JPG, GIF ou WebP)
//                  titre   = texte affiché sous le cadre
//
// POUR METTRE VOS IMAGES DÉFINITIVES :
//   1. soit vous remplacez les fichiers du dossier images/<période>/
//      en gardant le même nom (image1.png, image2.png...)
//   2. soit vous changez "fichier" ci-dessous pour pointer vers vos images.
// Vous pouvez ajouter ou retirer autant d'images que vous voulez :
// la salle se réorganise toute seule (4 cadres par rangée).
// Si une image est introuvable, un visuel temporaire est affiché à sa place.

export const PERIODES = [
  {
    debut: 2006, fin: 2011, couleur: "#d9534f",
    images: [
      { fichier: "images/2006-2011/image1.png", titre: "Image 1" },
      { fichier: "images/2006-2011/image2.png", titre: "Image 2" },
      { fichier: "images/2006-2011/image3.png", titre: "Image 3" },
    ],
  },
  {
    debut: 2011, fin: 2016, couleur: "#f0883e",
    images: [
      { fichier: "images/2011-2016/image1.png", titre: "Image 1" },
      { fichier: "images/2011-2016/image2.png", titre: "Image 2" },
      { fichier: "images/2011-2016/image3.png", titre: "Image 3" },
    ],
  },
  {
    debut: 2016, fin: 2021, couleur: "#e8c547",
    images: [
      { fichier: "images/2016-2021/image1.png", titre: "Image 1" },
      { fichier: "images/2016-2021/image2.png", titre: "Image 2" },
      { fichier: "images/2016-2021/image3.png", titre: "Image 3" },
    ],
  },
  {
    debut: 2021, fin: 2026, couleur: "#5cb85c",
    images: [
      { fichier: "images/2021-2026/image1.png", titre: "Image 1" },
      { fichier: "images/2021-2026/image2.png", titre: "Image 2" },
      { fichier: "images/2021-2026/image3.png", titre: "Image 3" },
    ],
  },
  {
    debut: 2026, fin: 2031, couleur: "#3fb8c4",
    images: [
      { fichier: "images/2026-2031/image1.png", titre: "Image 1" },
      { fichier: "images/2026-2031/image2.png", titre: "Image 2" },
      { fichier: "images/2026-2031/image3.png", titre: "Image 3" },
    ],
  },
  {
    debut: 2031, fin: 2036, couleur: "#4a7fd6",
    images: [
      { fichier: "images/2031-2036/image1.png", titre: "Image 1" },
      { fichier: "images/2031-2036/image2.png", titre: "Image 2" },
      { fichier: "images/2031-2036/image3.png", titre: "Image 3" },
    ],
  },
  {
    debut: 2036, fin: 2041, couleur: "#8e6bd6",
    images: [
      { fichier: "images/2036-2041/image1.png", titre: "Image 1" },
      { fichier: "images/2036-2041/image2.png", titre: "Image 2" },
      { fichier: "images/2036-2041/image3.png", titre: "Image 3" },
    ],
  },
  {
    debut: 2041, fin: 2046, couleur: "#d65fa8",
    images: [
      { fichier: "images/2041-2046/image1.png", titre: "Image 1" },
      { fichier: "images/2041-2046/image2.png", titre: "Image 2" },
      { fichier: "images/2041-2046/image3.png", titre: "Image 3" },
    ],
  },
];

// Petit utilitaire : "2006 - 2011"
export function libellePeriode(periode) {
  return `${periode.debut} - ${periode.fin}`;
}
