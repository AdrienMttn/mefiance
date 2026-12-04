// =====================================================================
//  ACCESSOIRES DU PINGOUIN
//  3 accessoires par salle, gagnés à la roulette du hall.
//  Ils sont enregistrés dans les cookies du navigateur et restent donc
//  disponibles d'une visite à l'autre.
//
//  Chaque accessoire occupe un emplacement : "tete", "visage" ou "cou".
//  Le pingouin peut en porter un par emplacement.
//
//  Dessin : motifs 16 x 16 posés par-dessus le pingouin, un par direction
//  (bas = de face, haut = de dos, cote = de profil). Chaque caractère
//  est un pixel dont la couleur est donnée par "couleurs" ("." = vide).
//  Une direction absente = accessoire invisible dans cette direction.
// =====================================================================

import { nouveauCanvas, creerFeuillePingouin } from "./pixelart.js";
import { PERIODES } from "./config.js";

export const EMPLACEMENTS = { tete: "Tête", visage: "Visage", cou: "Cou" };

// Lignes vides pour descendre un motif (ex. V(8) = 8 lignes vides)
const V = (n) => Array(n).fill("");

export const ACCESSOIRES = {
  // ---------- Laboratoire (2006-2011) ----------
  casqueChantier: {
    nom: "Casque de chantier", theme: "laboratoire", emplacement: "tete",
    couleurs: { a: "#f2c14e", A: "#c99a35", y: "#fff1b0" },
    bas:  [".....aaaaaa.....", "....aaayyaaa....", "...aaaaaaaaaa...", "..AAAAAAAAAAAA.."],
    haut: [".....aaaaaa.....", "....aaaaaaaa....", "...aaaaaaaaaa...", "..AAAAAAAAAAAA.."],
    cote: ["......aaaaa.....", ".....aaayaaa....", "....AAAAAAAAAA.."],
  },
  lunettesLabo: {
    nom: "Lunettes de protection", theme: "laboratoire", emplacement: "visage",
    couleurs: { a: "#7fc4ff", A: "#c22e2e" },
    bas:  [...V(3), "....aaaaaaaa....", "...Aa..aa..aA...", "...Aa..aa..aA...", "....aaa..aaa...."],
    haut: [...V(4), "...AAAAAAAAAA..."],
    cote: [...V(2), ".........aaa....", ".....AAAa.a....", ".........a.a....", ".........aaa...."],
  },
  medailleAtome: {
    nom: "Médaille de l'atome", theme: "laboratoire", emplacement: "cou",
    couleurs: { a: "#7fc4ff", A: "#d9534f", y: "#f2c14e" },
    bas:  [...V(8), ".....A....A.....", "......A..A......", ".......yy.......", "......yaay......", ".......yy......."],
    haut: [...V(8), "....AAAAAAAA...."],
    cote: [...V(7), "........AA......", ".........A......", ".........yy.....", ".........ya.....", ".........yy....."],
  },

  // ---------- Connaissances (2011-2016) ----------
  laurier: {
    nom: "Couronne de lauriers", theme: "connaissances", emplacement: "tete",
    couleurs: { a: "#4fae55", A: "#2f7a3a" },
    bas:  [".....a.aa.a.....", "....aA....Aa....", "...aA......Aa...", "...a........a..."],
    haut: [".....a.aa.a.....", "....aAaAAaAa....", "...aA......Aa..."],
    cote: ["......a.a.a.....", ".....aAaAaAa....", "....a.......a..."],
  },
  monocle: {
    nom: "Monocle", theme: "connaissances", emplacement: "visage",
    couleurs: { y: "#f2c14e" },
    bas:  [...V(3), "........yyyy....", "........y..y....", "........y..y....", "........yyyy....", "...........y....", "...........y...."],
    cote: [...V(2), ".........yyy....", ".........y.y....", ".........y.y....", ".........yyy....", "..........y....."],
  },
  echarpeObjectifs: {
    nom: "Echarpe des objectifs", theme: "connaissances", emplacement: "cou",
    couleurs: { r: "#e5243b", j: "#fcc30b", v: "#4c9f38", c: "#26bde2", m: "#dd1367", n: "#19486a" },
    bas:  [...V(8), "...rjvcmnrjvc...", "..........mn....", "..........rj...."],
    haut: [...V(8), "...rjvcmnrjvc...", ".....cm.........", ".....vr........."],
    cote: [...V(7), "....rjvcmnrjv...", "...nr...........", "...jv..........."],
  },

  // ---------- Univers (2016-2021) ----------
  antennes: {
    nom: "Antennes cosmiques", theme: "univers", emplacement: "tete",
    couleurs: { y: "#7fc4ff", a: "#c4cad4", A: "#c22e2e" },
    bas:  ["....y......y....", "....a......a....", "...AAAAAAAAAA..."],
    haut: ["....y......y....", "....a......a....", "...AAAAAAAAAA..."],
    cote: [".....y....y.....", ".....a....a.....", ".....AAAAAAA...."],
  },
  masque: {
    nom: "Masque chirurgical", theme: "univers", emplacement: "visage",
    couleurs: { a: "#bfeaf2", A: "#7fc4ff" },
    bas:  [...V(5), "...a........a...", "....aaaaaaaa....", "....aAaaaaAa....", ".....aaaaaa....."],
    haut: [...V(5), "...AAAAAAAAAA..."],
    cote: [...V(4), "...........aaaa.", "....A......aaaa.", ".....A.....aaa.."],
  },
  pendentifTrouNoir: {
    nom: "Pendentif trou noir", theme: "univers", emplacement: "cou",
    couleurs: { y: "#c4cad4", A: "#ff9a3c", n: "#000000" },
    bas:  [...V(8), "....y......y....", ".....y....y.....", "......yAAy......", "......AnnA......", "......yAAy......"],
    haut: [...V(8), "....yyyyyyyy...."],
    cote: [...V(7), "........y.......", ".........y......", "........AAA.....", "........AnA.....", "........AAA....."],
  },

  // ---------- Énergie (2021-2026) ----------
  casquetteSolaire: {
    nom: "Casquette solaire", theme: "energie", emplacement: "tete",
    couleurs: { y: "#e8c547", c: "#2f74d0", a: "#5cb85c", A: "#2f7a3a" },
    bas:  [".....ycycyc.....", "....aaaaaaaa....", "....aaaaaaaa....", "...AAAAAAAAAA..."],
    haut: [".....ycycyc.....", "....aaaaaaaa....", "....aaaaaaaa....", "...aaaaaaaaaa..."],
    cote: ["......ycyc......", ".....aaaaaaa....", ".....aaaaaaaAAA."],
  },
  masquePlongee: {
    nom: "Masque de plongée", theme: "energie", emplacement: "visage",
    couleurs: { a: "#ff9a3c", A: "#ffcf33" },
    bas:  ["", "............A...", "............A...", "....aaaaaaaaA...", "....a..aa..aA...", "....a..aa..a....", "....aaaaaaaa...."],
    haut: ["", "............A...", "............A...", "...aaaaaaaaaA..."],
    cote: ["........A.......", "........A.......", "........Aaaa....", "........Aa.a....", ".........a.a....", ".........aaa...."],
  },
  collierCoquillages: {
    nom: "Collier de coquillages", theme: "energie", emplacement: "cou",
    couleurs: { p: "#ff8fb1", w: "#ffffff", a: "#ffb347", A: "#c77a2a" },
    bas:  [...V(8), "...pwpwpwpwpw...", ".......aa.......", ".......AA......."],
    haut: [...V(8), "...pwpwpwpwpw..."],
    cote: [...V(7), "....pwpwpwpwp...", "..........aa....", "..........AA...."],
  },

  // ---------- Stade (2026-2031) ----------
  casquetteSport: {
    nom: "Casquette de sport", theme: "stade", emplacement: "tete",
    couleurs: { a: "#d9534f", A: "#8f2a2a", w: "#ffffff" },
    bas:  [".....aaaaaa.....", "....aaaaaaaa....", "....aaawwaaa....", "...AAAAAAAAAA..."],
    haut: [".....aaaaaa.....", "....aaaaaaaa....", "....aaaaaaaa....", "...aaaaaaaaaa..."],
    cote: ["......aaaaa.....", ".....aaaaaaa....", ".....aawaaaaAAA."],
  },
  lunettesSoleil: {
    nom: "Lunettes de soleil", theme: "stade", emplacement: "visage",
    couleurs: { y: "#e8c547", c: "#2b2d3a", w: "#7fc4ff" },
    bas:  [...V(3), "....yyyyyyyy....", "....yccyyccy....", "....ywcyywcy....", ".....yy..yy....."],
    haut: [...V(4), "...yyyyyyyyyy..."],
    cote: [...V(2), ".........yyy....", "......yyyycy....", ".........ywy....", "..........y....."],
  },
  casqueAudio: {
    nom: "Casque audio", theme: "stade", emplacement: "cou",
    couleurs: { a: "#e84a4a", A: "#c4cad4" },
    bas:  [...V(7), "..aa........aa..", "..aaAAAAAAAAaa..", "..aa........aa.."],
    haut: [...V(7), "..aa........aa..", "..aaAAAAAAAAaa.."],
    cote: [...V(6), ".........aa.....", "........Aaa.....", "........A......."],
  },

  // ---------- Antarctique (2031-2036) ----------
  bonnetPompon: {
    nom: "Bonnet à pompon", theme: "antarctique", emplacement: "tete",
    couleurs: { a: "#4a7fd6", A: "#2b3f66", w: "#ffffff" },
    bas:  [".......ww.......", "....aaaaaaaa....", "...aAaAaAaAaa...", "...wwwwwwwwww..."],
    haut: [".......ww.......", "....aaaaaaaa....", "...aAaAaAaAaa...", "...wwwwwwwwww..."],
    cote: ["........ww......", ".....aAaAaAa....", "....wwwwwwwww..."],
  },
  lunettesSki: {
    nom: "Lunettes de ski", theme: "antarctique", emplacement: "visage",
    couleurs: { a: "#ffffff", A: "#ff9a3c", y: "#fff1b0" },
    bas:  [...V(4), "...aaaaaaaaaa...", "...aAyAAAAyAa...", "...aaaa..aaaa..."],
    haut: [...V(4), "...aaaaaaaaaa..."],
    cote: [...V(3), "........aaaa....", "....aaaaAyAa....", "........aaaa...."],
  },
  echarpeRouge: {
    nom: "Echarpe rouge", theme: "antarctique", emplacement: "cou",
    couleurs: { a: "#d9534f", A: "#8f2a2a" },
    bas:  [...V(8), "...aaaaaaaaaa...", "..........aA....", "..........aA...."],
    haut: [...V(8), "...aaaaaaaaaa...", ".....Aa.........", ".....Aa........."],
    cote: [...V(7), "....aaaaaaaaa...", "...aA...........", "...aA..........."],
  },

  // ---------- Océan (2036-2041) ----------
  couronneAlgues: {
    nom: "Couronne d'algues", theme: "ocean", emplacement: "tete",
    couleurs: { a: "#4fae55", A: "#2f7a3a", r: "#ff6f61" },
    bas:  ["...a..r..a..a...", "...aa.a.aa.aa...", "...AAAAAAAAAA..."],
    haut: ["...a..r..a..a...", "...aa.a.aa.aa...", "...AAAAAAAAAA..."],
    cote: ["....a..r..a.....", "....aa.a.aa.....", "....AAAAAAAAA..."],
  },
  cacheOeil: {
    nom: "Cache-oeil de pirate", theme: "ocean", emplacement: "visage",
    couleurs: { a: "#2b1d12", A: "#c99a35" },
    bas:  [...V(3), "...AAAAAAAAAA...", "........aaaa....", "........aaaa....", ".........aa....."],
    haut: [...V(3), "...AAAAAAAAAA..."],
    cote: [...V(2), ".....AAAAAAA....", ".........aaa....", ".........aaa...."],
  },
  pendentifMammouth: {
    nom: "Pendentif mammouth", theme: "ocean", emplacement: "cou",
    couleurs: { y: "#c4cad4", a: "#ffd24a" },
    bas:  [...V(8), "....y......y....", ".....y....y.....", "......aaaa......", ".....aaaaaa.....", "......a..a......"],
    haut: [...V(8), "....yyyyyyyy...."],
    cote: [...V(7), "........y.......", ".........y......", ".........aaa....", "........aaaa....", "........a.a....."],
  },

  // ---------- Lune (2041-2046) ----------
  bulleSpatiale: {
    nom: "Bulle d'astronaute", theme: "lune", emplacement: "tete",
    couleurs: { c: "#bfeaf2", w: "#ffffff" },
    bas:  ["....cccccccc....", "...cw.......c...", "..c..........c..", "..c..........c..", "..c..........c..", "..c..........c..", "...c........c...", "....cccccccc...."],
    haut: ["....cccccccc....", "...c.......wc...", "..c..........c..", "..c..........c..", "..c..........c..", "..c..........c..", "...c........c...", "....cccccccc...."],
    cote: [".....ccccccc....", "....cw......c...", "...c.........c..", "...c..........c.", "...c...........c", "...c...........c", "....c.........c.", ".....ccccccccc.."],
  },
  moustache: {
    nom: "Moustache de détective", theme: "lune", emplacement: "visage",
    couleurs: { a: "#6b4425" },
    bas:  [...V(7), "....aaa..aaa....", "....a......a...."],
    cote: [...V(6), "...........aaa..", "...........a...."],
  },
  medailleDoute: {
    nom: "Médaille du doute", theme: "lune", emplacement: "cou",
    couleurs: { A: "#3fb8c4", y: "#f2c14e", n: "#5a3e10" },
    bas:  [...V(8), ".....A....A.....", "......A..A......", "......yyyy......", "......ynny......", "......yyny......", ".......yy......."],
    haut: [...V(8), "....AAAAAAAA...."],
    cote: [...V(7), "........A.......", ".........A......", ".........yyy....", ".........yny....", ".........yyy...."],
  },
};

// Accessoires proposés par une salle (ordre du catalogue)
export function accessoiresDeSalle(indexPeriode) {
  const theme = PERIODES[indexPeriode]?.theme;
  return Object.keys(ACCESSOIRES).filter((id) => ACCESSOIRES[id].theme === theme);
}
export const NOMBRE_TOTAL = () => PERIODES.reduce((n, _, i) => n + accessoiresDeSalle(i).length, 0);

// ---------------------------------------------------------------------
//  SAUVEGARDE DANS LES COOKIES
//   mefiance_accessoires = liste des accessoires gagnés  (ex. "monocle.masque")
//   mefiance_tenue       = accessoires portés            (ex. "tete-laurier.cou-masque")
//  Durée : 400 jours (le maximum accepté par les navigateurs).
// ---------------------------------------------------------------------
const COOKIE_COLLECTION = "mefiance_accessoires";
const COOKIE_TENUE = "mefiance_tenue";
const DUREE_COOKIE = 400 * 24 * 3600; // en secondes

function lireCookie(nom) {
  const ligne = document.cookie.split("; ").find((c) => c.startsWith(nom + "="));
  return ligne ? decodeURIComponent(ligne.slice(nom.length + 1)) : "";
}
function ecrireCookie(nom, valeur) {
  document.cookie = `${nom}=${encodeURIComponent(valeur)}; max-age=${DUREE_COOKIE}; path=/; SameSite=Lax`;
}

// On ne garde que les identifiants qui existent encore dans le catalogue
const collection = new Set(lireCookie(COOKIE_COLLECTION).split(".").filter((id) => ACCESSOIRES[id]));
const tenue = {};
lireCookie(COOKIE_TENUE).split(".").forEach((paire) => {
  const [emplacement, id] = paire.split("-");
  if (ACCESSOIRES[id]?.emplacement === emplacement && collection.has(id)) tenue[emplacement] = id;
});

export const possede = (id) => collection.has(id);
export const nombrePossedes = () => collection.size;
export const accessoirePorte = (emplacement) => tenue[emplacement] || null;
export const estPorte = (id) => tenue[ACCESSOIRES[id].emplacement] === id;

export function ajouterACollection(id) {
  if (!ACCESSOIRES[id] || collection.has(id)) return false;
  collection.add(id);
  ecrireCookie(COOKIE_COLLECTION, [...collection].join("."));
  return true;
}

// Porte l'accessoire (ou l'enlève s'il est déjà porté)
export function basculerPorte(id) {
  if (!collection.has(id)) return;
  const { emplacement } = ACCESSOIRES[id];
  if (tenue[emplacement] === id) delete tenue[emplacement];
  else tenue[emplacement] = id;
  ecrireCookie(COOKIE_TENUE, Object.entries(tenue).map(([e, i]) => `${e}-${i}`).join("."));
}

// ---------------------------------------------------------------------
//  SPRITES : une feuille de 9 images par accessoire (alignée sur celle
//  du pingouin) + une icône (pingouin de face qui porte l'accessoire)
// ---------------------------------------------------------------------
const PLUMAGE = { k: "#1d1b2e", g: "#3d3b60", w: "#f4f4ee", b: "#0b0b12", o: "#f2a03d" };

function dessinerMotif(ctx, lignes, couleurs, dx) {
  (lignes || []).forEach((ligne, y) => [...ligne].forEach((car, x) => {
    if (!couleurs[car]) return;
    ctx.fillStyle = couleurs[car];
    ctx.fillRect(dx + x, y, 1, 1);
  }));
}

function creerFeuilleAccessoire(acc) {
  const c = nouveauCanvas(16 * 9, 16);
  const ctx = c.getContext("2d");
  ["bas", "haut", "cote"].forEach((direction, d) => {
    for (let i = 0; i < 3; i++) dessinerMotif(ctx, acc[direction], acc.couleurs, (d * 3 + i) * 16);
  });
  return c;
}

export function chargerSpritesAccessoires() {
  const pingouin = creerFeuillePingouin(PLUMAGE);
  Object.entries(ACCESSOIRES).forEach(([id, acc]) => {
    const feuille = creerFeuilleAccessoire(acc);
    loadSprite(`acc-${id}`, feuille, { sliceX: 9 });
    const icone = nouveauCanvas(16, 16);
    const ctx = icone.getContext("2d");
    ctx.drawImage(pingouin, 0, 0, 16, 16, 0, 0, 16, 16);
    ctx.drawImage(feuille, 0, 0, 16, 16, 0, 0, 16, 16);
    loadSprite(`acc-icone-${id}`, icone);
  });
}

// Habille un pingouin (joueur ou aperçu) avec les accessoires portés.
// Les accessoires suivent l'image et l'orientation du pingouin.
const ORDRE = ["cou", "visage", "tete"]; // du dessous vers le dessus
export function habillerPingouin(pingouin) {
  let calques = [];
  function rafraichir() {
    calques.forEach((c) => c.destroy());
    calques = ORDRE.filter((e) => tenue[e]).map((e) => pingouin.add([sprite(`acc-${tenue[e]}`), pos(0, 0)]));
  }
  rafraichir();
  pingouin.onUpdate(() => calques.forEach((c) => { c.frame = pingouin.frame; c.flipX = pingouin.flipX; }));
  pingouin.rafraichirTenue = rafraichir;
  return pingouin;
}
