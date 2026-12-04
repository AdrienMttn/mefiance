// =====================================================================
//  CONFIGURATION DU JEU
//  C'est le fichier à modifier en premier : réglages, périodes, images, audio.
// =====================================================================

// ---------- Réglages généraux ----------
export const REGLAGES = {
  tuile: 16,             // taille d'une tuile (en pixels du jeu)
  largeurEcran: 480,     // résolution interne du jeu (agrandie à l'écran)
  hauteurEcran: 288,
  vitessePingouin: 90,   // pixels par seconde
  police: "pixel",       // nom de la police chargée dans main.js
  distanceRegard: 3.5,   // distance max (en cases) pour regarder l'image d'une salle
  volumeAudio: 0.8,      // volume des pistes des salles (0 à 1)
  dureeFonduAudio: 1.5,  // durée du fondu quand on ressort dans le hall (secondes)
  // Son joué quand on s'approche d'un gardien (fichier dans public/)
  sonGardien: { fichier: "audio/gardien/kais.mp3", volume: 0.8 },
  chanceGain: 0.6,       // roulette : chance de gagner un accessoire (0 à 1)
  rechargeRoulette: 8,   // roulette : secondes à attendre entre deux lancers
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
//  - audio       : la piste lancée en entrant dans la salle.
//                  fichier = chemin du son (MP3, OGG ou WAV)
//                  boucle  = true pour la rejouer sans fin (musique d'ambiance),
//                            false pour la jouer une fois (narration)
//                  volume  = facultatif, remplace REGLAGES.volumeAudio
//
// POUR METTRE VOS IMAGES DÉFINITIVES :
//   1. soit vous remplacez les fichiers du dossier images/<période>/
//      en gardant le même nom (image1.jpg)
//   2. soit vous changez "fichier" ci-dessous pour pointer vers vos images.
// Si une image est introuvable, un visuel temporaire est affiché à sa place.
//
// POUR METTRE VOS SONS DÉFINITIFS : même principe, remplacez
//   public/audio/<période>/ambiance.mp3 ou changez "fichier" ci-dessous.
// Si un son est introuvable, la salle reste simplement silencieuse.

export const PERIODES = [
  {
    debut: 2006, fin: 2010, couleur: "#d9534f", theme: "laboratoire",
    images: [
      { fichier: "images/2006-2011/image1.jpg" },
    ],
    audio: { fichier: "audio/2006-2011/ambiance.mp3", boucle: false },
  },
  {
    debut: 2011, fin: 2015, couleur: "#f0883e", theme: "connaissances",
    images: [
      { fichier: "images/2011-2016/image1.jpg" },
    ],
    audio: { fichier: "audio/2011-2016/ambiance.mp3", boucle: false },
  },
  {
    debut: 2016, fin: 2020, couleur: "#e8c547", theme: "univers",
    images: [
      { fichier: "images/2016-2021/image1.jpg" },
    ],
    audio: { fichier: "audio/2016-2021/ambiance.mp3", boucle: false },
  },
  {
    debut: 2021, fin: 2025, couleur: "#5cb85c", theme: "energie",
    images: [
      { fichier: "images/2021-2026/image1.jpg" },
    ],
    audio: { fichier: "audio/2021-2026/ambiance.mp3", boucle: false },
  },
  {
    debut: 2026, fin: 2030, couleur: "#3fb8c4", theme: "stade",
    images: [
      { fichier: "images/2026-2031/image1.jpg" },
    ],
    audio: { fichier: "audio/2026-2031/ambiance.mp3", boucle: false },
  },
  {
    debut: 2031, fin: 2035, couleur: "#4a7fd6", theme: "antarctique",
    images: [
      { fichier: "images/2031-2036/image1.jpg" },
    ],
    audio: { fichier: "audio/2031-2036/ambiance.mp3", boucle: false },
  },
  {
    debut: 2036, fin: 2040, couleur: "#8e6bd6", theme: "ocean",
    images: [
      { fichier: "images/2036-2041/image1.jpg" },
    ],
    audio: { fichier: "audio/2036-2041/ambiance.mp3", boucle: false },
  },
  {
    debut: 2041, fin: 2045, couleur: "#d65fa8", theme: "lune",
    images: [
      { fichier: "images/2041-2046/image1.jpg" },
    ],
    audio: { fichier: "audio/2041-2046/ambiance.mp3", boucle: false },
  },
];

// Petit utilitaire : "2006 - 2011"
export function libellePeriode(periode) {
  return `${periode.debut} - ${periode.fin}`;
}
