// =====================================================================
//  THÈMES DES SALLES 3D : décor et animations de chaque salle
//  Le thème d'une salle est choisi dans config.js (champ "theme").
//
//  La salle fait 9 cases de large (x de 1 à 10) et 8 de profondeur
//  (y de 1 à 9). Le tableau est au fond (y = 1), la sortie derrière
//  le joueur (y = 9). Le centre de la salle est (5.5, 5).
//
//  Pour chaque thème :
//   mur / sol / plafond : noms de textures (voir textures.js)
//   ciel        : remplace le plafond par un ciel ouvert
//   effetSol / effetPlafond : animation du sol / plafond (voir EFFETS)
//   brouillard  : couleur vers laquelle tout s'assombrit au loin
//   portee      : distance (en cases) à laquelle le brouillard est total
//   objets      : décor (voir objets.js) avec position et animation :
//                   x, y      position au sol      z      hauteur
//                   taille    hauteur de l'objet   socle  pose l'objet sur un socle
//                   fps       vitesse d'animation  solide on ne peut pas le traverser
//                   additif   brille comme une lumière / un hologramme
//                   mouvement : { type: "flotte" | "orbite" | "rebond" | "pulse", ... }
//   particules  : effets en nombre (neige, bulles, notes, étincelles...)
// =====================================================================

const PLANTES = [
  { objet: "plante", x: 1.5, y: 8.4, taille: 0.6, solide: true },
  { objet: "plante", x: 9.5, y: 8.4, taille: 0.6, solide: true },
];

export const THEMES = {
  // 2006-2011 : droits, physique et biologie
  laboratoire: {
    mur: "carrelage", sol: "damier", plafond: "dalles", brouillard: "#1a1626", portee: 14,
    objets: [
      { objet: "atome", x: 2.2, y: 2.2, taille: 0.55, socle: true, fps: 10, mouvement: { type: "flotte", amplitude: 0.06 } },
      { objet: "adn", x: 8.8, y: 2.2, taille: 0.8, socle: true, fps: 8 },
      { objet: "cellule", x: 2.0, y: 5.5, z: 0.7, taille: 0.45, fps: 6, additif: true, mouvement: { type: "flotte", amplitude: 0.12, vitesse: 1.2 } },
      { objet: "cellule", x: 9.0, y: 5.8, z: 0.9, taille: 0.35, fps: 6, additif: true, mouvement: { type: "flotte", amplitude: 0.1, vitesse: 1.7 } },
      ...PLANTES,
    ],
    // L'anneau de l'accélérateur de particules, qui tourne au-dessus de nos têtes
    particules: [{ objet: "etincelle", nombre: 26, mouvement: "anneau", centre: [5.5, 5], rayon: 3.2, z: 1.35, vitesse: 1.4, taille: 0.1, additif: true }],
  },

  // 2011-2016 : connaissances, objectifs communs et santé
  connaissances: {
    mur: "metal", sol: "grille", plafond: "dalles", brouillard: "#141820", portee: 13,
    objets: [
      { objet: "ecran", x: 2.2, y: 2.0, taille: 0.55, socle: true, fps: 4 },
      { objet: "ecran", x: 8.8, y: 2.0, taille: 0.55, socle: true, fps: 5 },
      { objet: "roue", x: 2.0, y: 5.8, z: 0.6, taille: 0.6, fps: 6, mouvement: { type: "flotte", amplitude: 0.08 } },
      { objet: "globe", x: 9.0, y: 5.8, taille: 0.45, socle: true, fps: 6 },
      { objet: "flacon", x: 9.0, y: 7.6, taille: 0.4, socle: true },
      ...PLANTES,
    ],
    // Gerbe d'étincelles : la découverte du boson de Higgs
    particules: [{ objet: "etincelle", nombre: 30, mouvement: "jaillit", centre: [5.5, 3.2], z: 1.1, vitesse: 1.2, taille: 0.09, additif: true }],
  },

  // 2016-2021 : nouvelles fenêtres sur l'univers et avancées sanitaires
  univers: {
    mur: "observatoire", sol: "sombre", effetSol: "ondes", plafond: "plafondSombre", brouillard: "#0a0c18", portee: 12,
    objets: [
      { objet: "trouNoir", x: 2.2, y: 4.5, z: 0.6, taille: 0.8, fps: 8, additif: true, mouvement: { type: "pulse", amplitude: 0.08 } },
      { objet: "virus", x: 8.8, y: 3.0, z: 0.7, taille: 0.4, fps: 6, mouvement: { type: "flotte", amplitude: 0.12 } },
      { objet: "virus", x: 8.6, y: 6.6, z: 0.9, taille: 0.3, fps: 6, mouvement: { type: "flotte", amplitude: 0.1, vitesse: 1.6 } },
      { objet: "flacon", x: 2.2, y: 7.4, taille: 0.45, socle: true },
    ],
    particules: [{ objet: "etincelle", nombre: 30, mouvement: "derive", z: 1.0, taille: 0.06, additif: true }],
  },

  // 2021-2026 : prévention, énergie et protection des biens communs
  energie: {
    mur: "aquarium", sol: "eau", effetSol: "vagues", plafond: "dalles", brouillard: "#0d2430", portee: 13,
    objets: [
      { objet: "soleil", x: 2.2, y: 2.4, taille: 0.5, socle: true, fps: 8, additif: true, mouvement: { type: "pulse", amplitude: 0.1, vitesse: 3 } },
      { objet: "flacon", x: 8.8, y: 2.4, taille: 0.4, socle: true },
      { objet: "globe", x: 8.8, y: 6.5, taille: 0.45, socle: true, fps: 6 },
      { objet: "tortue", z: 1.0, taille: 0.35, fps: 4, mouvement: { type: "orbite", centre: [5.5, 5.2], rayon: 2.4, vitesse: 0.35 } },
      { objet: "poisson", z: 0.8, taille: 0.18, fps: 6, mouvement: { type: "orbite", centre: [3.0, 6.5], rayon: 0.8, vitesse: 1.1 } },
      { objet: "poisson", z: 1.2, taille: 0.15, fps: 6, mouvement: { type: "orbite", centre: [7.5, 4.0], rayon: 1.0, vitesse: -0.9 } },
    ],
    particules: [{ objet: "bulle", nombre: 24, mouvement: "monte", vitesse: 0.4, taille: 0.06 }],
  },

  // 2026-2031 : sports inventés et concert mondial (en plein air)
  stade: {
    ciel: { degrade: ["#4aa8ff", "#bfe3ff"], nuages: true },
    mur: "haie", sol: "gazon", effetSol: "terrain", brouillard: "#bfe3ff", portee: 20,
    objets: [
      { objet: "but", x: 1.6, y: 5, taille: 0.6 },
      { objet: "but", x: 9.4, y: 5, taille: 0.6 },
      { objet: "ballon", y: 5, taille: 0.22, fps: 8, mouvement: { type: "rebond", hauteur: 0.6, vitesse: 3, de: 3, a: 8 } },
      { objet: "musicien", x: 2.2, y: 2.0, taille: 0.6, fps: 3 },
      { objet: "musicien", x: 8.8, y: 2.0, taille: 0.6, fps: 4 },
      { objet: "arbre", x: 1.5, y: 8.4, taille: 1.1, solide: true },
      { objet: "arbre", x: 9.5, y: 8.4, taille: 1.1, solide: true },
    ],
    particules: [{ objet: "note", nombre: 16, mouvement: "monte", zone: [1.5, 1.5, 9.5, 3.0], vitesse: 0.5, taille: 0.14 }],
  },

  // 2031-2036 : la Voie lactée en ville, pizza en Antarctique
  antarctique: {
    ciel: { degrade: ["#05061a", "#1d2a5a"], etoiles: true, voieLactee: true },
    mur: "glace", sol: "neige", brouillard: "#0b1028", portee: 15,
    objets: [
      { objet: "telescope", x: 2.0, y: 2.4, taille: 0.6, solide: true },
      { objet: "telescope", x: 9.0, y: 2.4, taille: 0.6, solide: true },
      { objet: "pizza", x: 8.8, y: 5.0, taille: 0.45, fps: 5, solide: true },
      { objet: "manchot", taille: 0.4, fps: 6, mouvement: { type: "orbite", centre: [2.8, 6.2], rayon: 0.7, vitesse: 0.8 } },
      { objet: "manchot", taille: 0.35, fps: 7, mouvement: { type: "orbite", centre: [7.6, 7.0], rayon: 0.5, vitesse: -1.0 } },
    ],
    particules: [{ objet: "flocon", nombre: 70, mouvement: "tombe", vitesse: 0.35, taille: 0.05 }],
  },

  // 2036-2041 : cache-cache sous-marin, mammouths en lumière
  ocean: {
    mur: "corail", sol: "sable", effetSol: "caustiques", plafond: "eau", effetPlafond: "caustiques",
    brouillard: "#0c3442", portee: 10,
    objets: [
      { objet: "pieuvre", x: 2.3, y: 3.0, taille: 0.55, fps: 5, mouvement: { type: "flotte", amplitude: 0.1, vitesse: 0.8 } },
      { objet: "sousMarin", z: 1.1, taille: 0.3, fps: 6, mouvement: { type: "orbite", centre: [5.5, 5.0], rayon: 2.8, vitesse: -0.3 } },
      { objet: "poisson", z: 0.9, taille: 0.16, fps: 6, mouvement: { type: "orbite", centre: [8.0, 3.0], rayon: 0.9, vitesse: 1.2 } },
      { objet: "poisson", z: 0.5, taille: 0.14, fps: 6, mouvement: { type: "orbite", centre: [3.5, 7.0], rayon: 0.7, vitesse: -1.4 } },
      { objet: "mammouth", x: 8.6, y: 6.3, taille: 0.9, fps: 3, additif: true, opacite: 0.8, mouvement: { type: "pulse", amplitude: 0.03, vitesse: 2 } },
    ],
    particules: [{ objet: "bulle", nombre: 40, mouvement: "monte", vitesse: 0.5, taille: 0.06 }],
  },

  // 2041-2046 : football sur la Lune, coupe du monde du doute
  lune: {
    ciel: {
      degrade: ["#000000", "#0b0b18"], etoiles: true,
      astre: { objet: "terre", direction: -Math.PI / 2 + 0.45, y: 12, taille: 46, fps: 2 },
    },
    mur: "lune", sol: "lune", brouillard: "#050508", portee: 16,
    objets: [
      { objet: "ballon", y: 4.5, taille: 0.22, fps: 4, mouvement: { type: "rebond", hauteur: 1.2, vitesse: 1.2, de: 3, a: 8 } },
      { objet: "astronaute", x: 2.6, y: 5.5, taille: 0.6, fps: 2, mouvement: { type: "flotte", amplitude: 0.15, vitesse: 1.2 } },
      { objet: "astronaute", x: 8.4, y: 6.0, taille: 0.6, fps: 2, mouvement: { type: "flotte", amplitude: 0.2, vitesse: 0.9 } },
      { objet: "trophee", x: 8.8, y: 2.2, taille: 0.55, socle: true, fps: 8 },
    ],
    particules: [{ objet: "poissonAvril", nombre: 8, mouvement: "tombe", vitesse: 0.25, taille: 0.12 }],
  },
};
