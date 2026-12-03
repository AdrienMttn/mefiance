// =====================================================================
//  TEXTURES DES SALLES 3D (murs, sols, plafonds, tableau, porte)
//  Toutes dessinées par le code en 64 x 64 pixels, style pixel art.
//  La couleur de la période (config.js) sert de liseré sur les murs.
// =====================================================================

import { nouveauCanvas } from "../pixelart.js";
import { REGLAGES } from "../config.js";
import { texture } from "./moteur.js";

const N = 64; // taille des textures

function dessiner(l, h, fn) {
  const c = nouveauCanvas(l, h);
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  fn(g, l, h);
  return c;
}
const rect = (g, x, y, l, h, coul) => { g.fillStyle = coul; g.fillRect(x, y, l, h); };

// Petit bruit déterministe (toujours le même dessin)
function hasard(graine) {
  let s = graine;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
function grain(g, couleurs, nombre, graine, taille = 1) {
  const r = hasard(graine);
  for (let i = 0; i < nombre; i++) rect(g, (r() * N) | 0, (r() * N) | 0, taille, taille, couleurs[(r() * couleurs.length) | 0]);
}

// ---------------------------------------------------------------------
//  MURS  (la texture couvre toute la hauteur du mur)
//  Chaque fonction reçoit la couleur de la période (liseré).
// ---------------------------------------------------------------------
const MURS = {
  // Carrelage blanc de laboratoire
  carrelage: (g, accent) => {
    rect(g, 0, 0, N, N, "#e9eef0");
    for (let y = 0; y < N; y += 8) for (let x = 0; x < N; x += 8) {
      rect(g, x, y, 8, 1, "#c4ced3"); rect(g, x, y, 1, 8, "#c4ced3");
      rect(g, x + 1, y + 1, 3, 1, "#ffffff");
    }
    rect(g, 0, 48, N, 3, accent);
  },
  // Panneaux métalliques rivetés
  metal: (g, accent) => {
    rect(g, 0, 0, N, N, "#4a5160");
    for (let y = 0; y < N; y += 16) {
      rect(g, 0, y, N, 1, "#6b7486"); rect(g, 0, y + 15, N, 1, "#2c3039");
      for (let x = 3; x < N; x += 10) rect(g, x, y + 3, 2, 2, "#8a93a6");
    }
    rect(g, 31, 0, 2, N, "#2c3039");
    rect(g, 0, 50, N, 3, accent);
  },
  // Panneaux sombres avec petits écrans lumineux
  observatoire: (g, accent) => {
    rect(g, 0, 0, N, N, "#1b2340");
    rect(g, 0, 0, N, 2, "#2f3b66");
    rect(g, 8, 10, 48, 26, "#0c1022");
    for (let x = 10; x < 54; x++) rect(g, x, 23 + Math.round(6 * Math.sin(x / 3)), 1, 1, accent);
    rect(g, 8, 10, 48, 1, "#3d4c80");
    grain(g, ["#25305a", "#141a33"], 120, 7);
    rect(g, 0, 50, N, 3, accent);
  },
  // Verre d'aquarium bleu-vert
  aquarium: (g, accent) => {
    for (let y = 0; y < N; y++) rect(g, 0, y, N, 1, `rgb(${20 + y},${90 + y},${120 + y})`);
    for (let i = 0; i < 10; i++) rect(g, 6 + i * 6, 6 + (i * 13) % 30, 2, 2, "#bfeaf2");
    rect(g, 0, 0, N, 3, "#2c3f4a"); rect(g, 0, 0, 3, N, "#2c3f4a");
    rect(g, 0, 52, N, 12, "#2c3f4a"); rect(g, 0, 52, N, 2, accent);
  },
  // Haie de verdure (stade en plein air)
  haie: (g, accent) => {
    rect(g, 0, 0, N, N, "#2f7a3a");
    grain(g, ["#4fae55", "#245f2d", "#3c9446", "#6cc56f"], 700, 11, 2);
    rect(g, 0, 54, N, 10, "#6b4425");
    rect(g, 0, 54, N, 2, accent);
  },
  // Blocs de glace (Antarctique)
  glace: (g, accent) => {
    rect(g, 0, 0, N, N, "#cfe8f3");
    for (let y = 0; y < N; y += 16) {
      const d = (y / 16) % 2 ? 16 : 0;
      rect(g, 0, y + 15, N, 1, "#9cc6da");
      for (let x = d; x < N + 32; x += 32) rect(g, x % N, y, 1, 16, "#9cc6da");
      rect(g, 0, y, N, 1, "#f4fbff");
    }
    grain(g, ["#e6f5fb", "#b5d9ea"], 80, 5);
    rect(g, 0, 56, N, 2, accent);
  },
  // Roche et coraux (fonds marins)
  corail: (g, accent) => {
    rect(g, 0, 0, N, N, "#2d4f5c");
    grain(g, ["#3b6676", "#1f3a45", "#456f7d"], 500, 3, 2);
    const r = hasard(19);
    for (let i = 0; i < 9; i++) {
      const x = (r() * 60) | 0, h = 6 + ((r() * 14) | 0);
      const c = ["#ff6f61", "#ffb347", "#c86dd7", "#ff8fb1"][i % 4];
      rect(g, x, N - h - 4, 2, h, c); rect(g, x - 2, N - h, 6, 2, c);
    }
    rect(g, 0, 60, N, 2, accent);
  },
  // Roche lunaire
  lune: (g, accent) => {
    rect(g, 0, 0, N, N, "#8e8e96");
    grain(g, ["#a3a3ab", "#77777f", "#6a6a72", "#b5b5bd"], 600, 23, 2);
    [[14, 18, 6], [44, 36, 8], [24, 46, 4]].forEach(([x, y, r]) => {
      rect(g, x - r, y - r / 2, r * 2, r, "#6a6a72"); rect(g, x - r, y - r / 2, r * 2, 1, "#5a5a62");
    });
    rect(g, 0, 58, N, 2, accent);
  },
};

// ---------------------------------------------------------------------
//  SOLS ET PLAFONDS  (une texture = une case de la grille)
// ---------------------------------------------------------------------
const SOLS = {
  damier: (g) => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) rect(g, x * 32, y * 32, 32, 32, (x + y) % 2 ? "#2b2d3a" : "#d8d4c8");
  },
  grille: (g) => {
    rect(g, 0, 0, N, N, "#3a3f4b");
    for (let i = 0; i < N; i += 8) { rect(g, i, 0, 1, N, "#262a33"); rect(g, 0, i, N, 1, "#262a33"); }
    rect(g, 0, 0, N, 1, "#5a6070"); rect(g, 0, 0, 1, N, "#5a6070");
  },
  sombre: (g) => {
    rect(g, 0, 0, N, N, "#1d2238");
    rect(g, 0, 0, N, 1, "#2c3354"); rect(g, 0, 0, 1, N, "#2c3354");
    grain(g, ["#232945", "#171b2e"], 150, 9);
  },
  eau: (g) => {
    rect(g, 0, 0, N, N, "#1d6f8c");
    grain(g, ["#2486a8", "#165a73"], 300, 4, 2);
  },
  gazon: (g) => {
    rect(g, 0, 0, 32, N, "#3c9a46"); rect(g, 32, 0, 32, N, "#46aa50");
    grain(g, ["#358a3e", "#52b85c"], 200, 8);
  },
  neige: (g) => {
    rect(g, 0, 0, N, N, "#eef6fa");
    grain(g, ["#d9e9f1", "#ffffff", "#c9dde8"], 300, 13, 2);
  },
  sable: (g) => {
    rect(g, 0, 0, N, N, "#c9b27c");
    grain(g, ["#b89f68", "#d8c48f", "#a88e5c"], 500, 17);
  },
  lune: (g) => {
    rect(g, 0, 0, N, N, "#9a9aa2");
    grain(g, ["#a8a8b0", "#85858d", "#b4b4bc"], 500, 29, 2);
    g.fillStyle = "#74747c"; g.beginPath(); g.ellipse(40, 22, 11, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#8a8a92"; g.beginPath(); g.ellipse(41, 23, 8, 5, 0, 0, Math.PI * 2); g.fill();
  },
  // Plafonds
  dalles: (g) => {
    rect(g, 0, 0, N, N, "#8b8f9c");
    rect(g, 0, 0, N, 2, "#6a6e7a"); rect(g, 0, 0, 2, N, "#6a6e7a");
    rect(g, 16, 16, 32, 32, "#fff6d8"); rect(g, 16, 16, 32, 2, "#ffffff");
  },
  plafondSombre: (g) => {
    rect(g, 0, 0, N, N, "#141a30");
    rect(g, 0, 0, N, 2, "#222a48"); rect(g, 0, 0, 2, N, "#222a48");
    rect(g, 28, 28, 8, 8, "#7fa8ff");
  },
};

// Effets animés appliqués pixel par pixel sur le sol ou le plafond
// (c = couleur de la texture, x/y = position dans la salle, t = temps)
function eclaircir(c, k) {
  const r = Math.min(255, (c & 255) + k), g = Math.min(255, ((c >> 8) & 255) + k), b = Math.min(255, ((c >> 16) & 255) + k);
  return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
}
export const EFFETS = {
  // Reflets de lumière ondulants (sous l'eau)
  caustiques: (c, x, y, t) => {
    const v = Math.sin(x * 3.1 + t * 1.3) + Math.sin(y * 3.7 - t * 1.1) + Math.sin((x + y) * 2.3 + t * 0.7);
    return v > 1.6 ? eclaircir(c, 40) : c;
  },
  // Ondes gravitationnelles : anneaux qui partent du centre de la salle
  ondes: (c, x, y, t) => {
    const d = Math.hypot(x - 5.5, y - 4.5);
    return Math.sin(d * 4 - t * 3) > 0.92 ? eclaircir(c, 70) : c;
  },
  // Vaguelettes à la surface de l'eau
  vagues: (c, x, y, t) => (Math.sin(x * 5 + Math.sin(y * 3 + t) * 2 + t * 2) > 0.85 ? eclaircir(c, 45) : c),
  // Lignes blanches du terrain de foot
  terrain: (c, x, y) => {
    const d = Math.hypot(x - 5.5, y - 5);
    const ligne = Math.abs(d - 1.5) < 0.05 || Math.abs(y - 5) < 0.04 || Math.abs(x - 1.2) < 0.05 || Math.abs(x - 9.8) < 0.05;
    return ligne ? 0xffffffff : c;
  },
};

export function textureMur(nom, accent) {
  return texture(dessiner(N, N, (g) => (MURS[nom] || MURS.carrelage)(g, accent)));
}
export function textureSol(nom) {
  return texture(dessiner(N, N, (g) => (SOLS[nom] || SOLS.damier)(g)));
}

// Le tableau : l'image de la salle dans un cadre doré, posée sur le mur.
// Il couvre "cases" cases de large et toute la hauteur du mur.
export function textureTableau(nomMur, accent, source, cases, hauteurMur) {
  const l = 640, h = Math.round(l * hauteurMur / cases);
  const fond = dessiner(N, N, (g) => (MURS[nomMur] || MURS.carrelage)(g, accent));
  return texture(dessiner(l, h, (g) => {
    for (let i = 0; i < cases; i++) g.drawImage(fond, Math.round(i * l / cases), 0, Math.ceil(l / cases), h);
    // Image la plus grande possible en gardant ses proportions
    const marge = 14;
    const e = Math.min((l - 2 * marge - 16) / source.width, (h - 2 * marge - 16) / source.height);
    const il = Math.round(source.width * e), ih = Math.round(source.height * e);
    const ix = Math.round((l - il) / 2), iy = Math.round((h - ih) / 2) - 4;
    rect(g, ix - 10, iy - 10, il + 20, ih + 20, "#7a5418");
    rect(g, ix - 8, iy - 8, il + 16, ih + 16, "#e0b04a");
    rect(g, ix - 4, iy - 4, il + 8, ih + 8, "#3a2614");
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(source, ix, iy, il, ih);
  }));
}

// La porte de sortie, avec son panneau vert "SORTIE"
export function texturePorte(accent) {
  return texture(dessiner(N, N, (g) => {
    rect(g, 0, 0, N, N, "#2e2118");
    rect(g, 6, 18, 25, 46, "#8a5a32"); rect(g, 33, 18, 25, 46, "#8a5a32");
    [[9, 22], [36, 22], [9, 42], [36, 42]].forEach(([x, y]) => { rect(g, x, y, 19, 16, "#6e4526"); rect(g, x, y, 19, 1, "#a56d3e"); });
    rect(g, 27, 40, 2, 4, "#f2c14e"); rect(g, 35, 40, 2, 4, "#f2c14e");
    rect(g, 10, 3, 44, 11, "#1f8f3a"); rect(g, 10, 3, 44, 1, "#5fd47a");
    g.fillStyle = "#ffffff"; g.font = `8px "${REGLAGES.police}", monospace`;
    g.textAlign = "center"; g.textBaseline = "top"; g.fillText("SORTIE", 32, 5);
    rect(g, 0, 16, N, 2, accent);
  }));
}
