// =====================================================================
//  OBJETS DE DÉCOR DES SALLES 3D (pixel art dessiné par le code)
//  Chaque objet est une liste d'images (une seule si l'objet est fixe,
//  plusieurs pour une animation image par image).
// =====================================================================

import { nouveauCanvas, creerFeuillePingouin, creerPlante } from "../pixelart.js";
import { texture } from "./moteur.js";

function dessiner(l, h, fn) {
  const c = nouveauCanvas(l, h);
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  fn(g, l, h);
  return c;
}
const rect = (g, x, y, l, h, c) => { g.fillStyle = c; g.fillRect(x, y, l, h); };
const rond = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const ovale = (g, x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.fill(); };
const trait = (g, x1, y1, x2, y2, c, e = 1) => { g.strokeStyle = c; g.lineWidth = e; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
const anneau = (g, x, y, rx, ry, c, e = 1, a = 0) => { g.strokeStyle = c; g.lineWidth = e; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.stroke(); };
const images = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n));

// Extrait une image 16 x 16 de la feuille du pingouin
function imagePingouin(index) {
  const feuille = creerFeuillePingouin({ k: "#1d1b2e", g: "#3d3b60", w: "#f4f4ee", b: "#0b0b12", o: "#f2a03d" });
  return dessiner(16, 16, (g) => g.drawImage(feuille, index * 16, 0, 16, 16, 0, 0, 16, 16));
}

const DESSINS = {
  socle: () => [dessiner(24, 32, (g) => {
    rect(g, 2, 0, 20, 4, "#d9d4c7"); rect(g, 4, 4, 16, 24, "#bdb6a6");
    rect(g, 4, 4, 3, 24, "#d9d4c7"); rect(g, 2, 28, 20, 4, "#a39c8c");
  })],
  plante: () => [creerPlante()],

  // --- 2006-2011 : droits, physique, biologie ---
  atome: () => images(8, (i, n) => dessiner(32, 32, (g) => {
    [0, Math.PI / 3, -Math.PI / 3].forEach((a) => anneau(g, 16, 16, 14, 5, "#7fc4ff", 1, a));
    rond(g, 16, 16, 4, "#ff5a5a"); rond(g, 15, 15, 1.5, "#ffb0b0");
    [0, Math.PI / 3, -Math.PI / 3].forEach((a, k) => {
      const p = (i / n) * Math.PI * 2 + k * 2;
      const ex = 14 * Math.cos(p), ey = 5 * Math.sin(p);
      rond(g, 16 + ex * Math.cos(a) - ey * Math.sin(a), 16 + ex * Math.sin(a) + ey * Math.cos(a), 2, "#ffe66b");
    });
  })),
  cellule: () => images(6, (i, n) => dessiner(40, 24, (g) => {
    const s = 1 + 0.06 * Math.sin((i / n) * Math.PI * 2);
    ovale(g, 20, 12, 18 * s, 10 * s, "#1e7a5a"); ovale(g, 20, 12, 15 * s, 7.5 * s, "#2fd38f");
    anneau(g, 20, 12, 7, 4.5, "#c9ffb0", 1.5); anneau(g, 20, 12, 4, 2.5, "#ff7ad9", 1);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + i * 0.2;
      rect(g, 20 + Math.cos(a) * 19 * s, 12 + Math.sin(a) * 11 * s, 1, 1, "#9dffb0");
    }
  })),
  adn: () => images(8, (i, n) => dessiner(16, 40, (g) => {
    for (let y = 2; y < 38; y += 2) {
      const p = y / 5 + (i / n) * Math.PI * 2;
      const a = 8 + 6 * Math.sin(p), b = 8 - 6 * Math.sin(p);
      if (y % 4 === 0) trait(g, a, y + 0.5, b, y + 0.5, "#ffffff55");
      rect(g, a - 1, y, 2, 2, Math.cos(p) > 0 ? "#ff5a7a" : "#a8324a");
      rect(g, b - 1, y, 2, 2, Math.cos(p) > 0 ? "#3a7bff" : "#2a3f9a");
    }
  })),
  etincelle: () => images(4, (i) => dessiner(9, 9, (g) => {
    const c = ["#ffe66b", "#ff9a3c", "#7fc4ff", "#ff5a5a"][i];
    rect(g, 4, 0, 1, 9, c); rect(g, 0, 4, 9, 1, c); rect(g, 3, 3, 3, 3, "#ffffff");
  })),

  // --- 2011-2016 : connaissances, objectifs communs, santé ---
  ecran: () => images(6, (i, n) => dessiner(40, 30, (g) => {
    rect(g, 0, 0, 40, 26, "#2c3039"); rect(g, 2, 2, 36, 22, "#0b1a2a");
    rect(g, 18, 26, 4, 4, "#2c3039");
    let py = 20;
    for (let x = 3; x < 37; x++) {
      const pic = 13 * Math.exp(-(((x - 22) / 2.2) ** 2)) * (0.6 + 0.4 * Math.sin((i / n) * Math.PI * 2));
      const y = Math.round(20 - pic - 2 * Math.abs(Math.sin(x * 1.7)));
      trait(g, x - 0.5, py, x + 0.5, y, "#ffd24a"); py = y;
    }
  })),
  roue: () => images(8, (i, n) => dessiner(32, 32, (g) => {
    const couleurs = ["#e5243b", "#dda63a", "#4c9f38", "#c5192d", "#ff3a21", "#26bde2", "#fcc30b", "#a21942", "#fd6925",
      "#dd1367", "#fd9d24", "#bf8b2e", "#3f7e44", "#0a97d9", "#56c02b", "#00689d", "#19486a"];
    couleurs.forEach((c, k) => {
      const a0 = (k / couleurs.length) * Math.PI * 2 + (i / n) * (Math.PI * 2 / couleurs.length);
      g.fillStyle = c; g.beginPath(); g.moveTo(16, 16); g.arc(16, 16, 15, a0, a0 + Math.PI * 2 / couleurs.length + 0.02); g.fill();
    });
    rond(g, 16, 16, 7, "#ffffff");
  })),
  globe: () => images(8, (i, n) => dessiner(32, 32, (g) => {
    rond(g, 16, 16, 14, "#2f74d0");
    g.save(); g.beginPath(); g.arc(16, 16, 14, 0, Math.PI * 2); g.clip();
    [[0, -5, 6, 4], [9, 4, 5, 7], [-8, 6, 4, 5], [16, -8, 5, 3]].forEach(([x, y, rx, ry]) => {
      const dx = ((x + (i / n) * 32 + 16) % 32) - 16;
      ovale(g, 16 + dx, 16 + y, rx, ry, "#4fb85a");
    });
    g.restore();
    rond(g, 11, 10, 3, "#ffffff44");
  })),

  // --- 2016-2021 : univers et santé ---
  trouNoir: () => images(8, (i, n) => dessiner(40, 40, (g) => {
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * Math.PI * 2 + (i / n) * 0.8;
      const r = 13 + (k % 3);
      const c = k % 2 ? "#ffb347" : "#ff7a1a";
      rect(g, 20 + Math.cos(a) * r - 1.5, 20 + Math.sin(a) * r - 1.5, 3, 3, Math.sin(a) > 0 ? "#ffe08a" : c);
    }
    rond(g, 20, 20, 10, "#000000");
  })),
  virus: () => images(6, (i, n) => dessiner(28, 28, (g) => {
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + (i / n) * (Math.PI / 5);
      trait(g, 14, 14, 14 + Math.cos(a) * 12, 14 + Math.sin(a) * 12, "#c22e2e", 1);
      rond(g, 14 + Math.cos(a) * 12, 14 + Math.sin(a) * 12, 2, "#e84a4a");
    }
    rond(g, 14, 14, 8, "#9aa2b0"); rond(g, 12, 12, 2, "#c4cad4");
  })),
  flacon: () => [dessiner(16, 32, (g) => {
    rect(g, 4, 0, 8, 4, "#3a7bff"); rect(g, 5, 4, 6, 3, "#c4cad4");
    rect(g, 1, 7, 14, 24, "#dff3ff"); rect(g, 1, 14, 14, 10, "#ffffff");
    rect(g, 3, 17, 10, 1, "#3a7bff"); rect(g, 3, 20, 7, 1, "#3a7bff");
    rect(g, 2, 8, 2, 22, "#ffffff"); rect(g, 1, 30, 14, 2, "#9cc6da");
  })],

  // --- 2021-2026 : prévention, énergie, biens communs ---
  soleil: () => images(6, (i, n) => dessiner(32, 32, (g) => {
    const s = 0.85 + 0.15 * Math.sin((i / n) * Math.PI * 2);
    rond(g, 16, 16, 15 * s, "#ff7a1a"); rond(g, 16, 16, 11 * s, "#ffc24a"); rond(g, 16, 16, 6 * s, "#ffffff");
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + i * 0.3;
      rect(g, 16 + Math.cos(a) * 15 - 1, 16 + Math.sin(a) * 15 - 1, 2, 2, "#fff1b0");
    }
  })),
  tortue: () => images(4, (i) => dessiner(32, 20, (g) => {
    const p = [0, 2, 0, -2][i];
    ovale(g, 7, 6 - p, 6, 2.5, "#5fa86a", -0.5); ovale(g, 7, 15 + p, 6, 2.5, "#5fa86a", 0.5);
    ovale(g, 25, 10, 5, 3.5, "#6fba78");
    ovale(g, 15, 10, 10, 7, "#6b4425"); ovale(g, 15, 10, 8, 5.5, "#9a6a3a");
    rect(g, 12, 7, 2, 2, "#6b4425"); rect(g, 17, 11, 2, 2, "#6b4425");
    rect(g, 27, 9, 1, 1, "#000000");
  })),
  poisson: () => images(4, (i) => dessiner(20, 12, (g) => {
    const q = [0, 1, 0, -1][i];
    g.fillStyle = "#ff9a3c"; g.beginPath(); g.moveTo(4, 6); g.lineTo(0, 1 + q); g.lineTo(0, 11 + q); g.fill();
    ovale(g, 11, 6, 8, 4.5, "#ffb347"); rect(g, 9, 2, 1, 8, "#ffffff"); rond(g, 15.5, 5, 1.2, "#000000");
  })),

  // --- 2026-2031 : sports inventés et concert mondial ---
  ballon: () => images(4, (i) => dessiner(16, 16, (g) => {
    rond(g, 8, 8, 7.5, "#ffffff");
    [[8, 8], [3, 4], [13, 4], [3, 12], [13, 12]].forEach(([x, y], k) => {
      const a = i * 0.8;
      const dx = k ? Math.cos(a) * (x - 8) - Math.sin(a) * (y - 8) : 0, dy = k ? Math.sin(a) * (x - 8) + Math.cos(a) * (y - 8) : 0;
      rond(g, 8 + dx, 8 + dy, 2, "#1d1b2e");
    });
  })),
  but: () => [dessiner(48, 24, (g) => {
    for (let x = 2; x < 46; x += 4) rect(g, x, 2, 1, 22, "#dfe6ea");
    for (let y = 4; y < 24; y += 4) rect(g, 2, y, 44, 1, "#dfe6ea");
    rect(g, 0, 0, 48, 2, "#ffffff"); rect(g, 0, 0, 2, 24, "#ffffff"); rect(g, 46, 0, 2, 24, "#ffffff");
  })],
  note: () => ["#ff5a7a", "#ffd24a", "#5fd47a", "#7fc4ff"].map((c) => dessiner(12, 16, (g) => {
    rond(g, 4, 12, 3.5, c); rect(g, 7, 1, 1.5, 11, c); rect(g, 7, 1, 4, 2, c); rect(g, 9, 3, 2, 2, c);
  })),
  musicien: () => images(2, (i) => dessiner(16, 28, (g) => {
    rect(g, 4, 4 - i, 8, 7, "#f0c8a0"); rect(g, 4, 2 - i, 8, 3, "#5a3a20");
    rect(g, 3, 11, 10, 9, "#e84a4a"); rect(g, 4, 20, 3, 8, "#2c3f6a"); rect(g, 9, 20, 3, 8, "#2c3f6a");
    ovale(g, 8, 16, 5, 3, "#c77a2a", 0.5); rect(g, 10, 9 + i, 6, 1, "#5a3a20");
  })),
  arbre: () => [dessiner(32, 48, (g) => {
    rect(g, 13, 30, 6, 18, "#6b4425");
    rond(g, 16, 18, 14, "#2f7a3a"); rond(g, 10, 22, 8, "#3c9446"); rond(g, 22, 13, 8, "#4fae55"); rond(g, 13, 11, 5, "#6cc56f");
  })],

  // --- 2031-2036 : Voie lactée en ville, pizza en Antarctique ---
  telescope: () => [dessiner(24, 32, (g) => {
    trait(g, 12, 18, 4, 31, "#3a3f4b", 2); trait(g, 12, 18, 20, 31, "#3a3f4b", 2); trait(g, 12, 18, 12, 31, "#3a3f4b", 2);
    g.save(); g.translate(12, 14); g.rotate(-0.6);
    rect(g, -10, -3, 20, 6, "#dfe6ea"); rect(g, 8, -4, 4, 8, "#9aa2b0"); rect(g, -10, -3, 20, 1, "#ffffff");
    g.restore();
  })],
  manchot: () => [imagePingouin(0), imagePingouin(1), imagePingouin(0), imagePingouin(2)],
  pizza: () => images(4, (i) => dessiner(32, 28, (g) => {
    for (let k = 0; k < 3; k++) {
      const y = 10 - ((i * 3 + k * 4) % 10);
      rect(g, 10 + k * 6 + Math.sin(i + k) * 1.5, y, 2, 3, "#ffffff88");
    }
    rect(g, 4, 22, 24, 6, "#8a5a32"); rect(g, 2, 20, 28, 3, "#a56d3e");
    ovale(g, 16, 17, 13, 4.5, "#d9a04a"); ovale(g, 16, 17, 11, 3.5, "#d9452b");
    [[10, 16], [16, 18], [21, 16], [13, 18], [19, 15]].forEach(([x, y]) => rect(g, x, y, 2, 1.5, "#fff1b0"));
  })),
  flocon: () => [dessiner(7, 7, (g) => {
    rect(g, 3, 0, 1, 7, "#ffffff"); rect(g, 0, 3, 7, 1, "#ffffff"); rect(g, 1, 1, 1, 1, "#ffffff");
    rect(g, 5, 1, 1, 1, "#ffffff"); rect(g, 1, 5, 1, 1, "#ffffff"); rect(g, 5, 5, 1, 1, "#ffffff");
  })],

  // --- 2036-2041 : cache-cache sous-marin, mammouths en lumière ---
  pieuvre: () => images(6, (i, n) => dessiner(32, 32, (g) => {
    for (let k = 0; k < 6; k++) {
      const x0 = 8 + k * 3.2, ph = (i / n) * Math.PI * 2 + k;
      for (let s = 0; s < 6; s++) rect(g, x0 + Math.sin(ph + s * 0.7) * (s * 0.6) - 1, 18 + s * 2, 3, 3, "#7a6a8a");
    }
    ovale(g, 16, 12, 10, 9, "#8c7c9e"); ovale(g, 13, 8, 3, 2, "#a898b8");
    rond(g, 12, 13, 2.5, "#ffffff"); rond(g, 20, 13, 2.5, "#ffffff");
    const r = i % 3 === 0 ? 0 : 1;
    rect(g, 12 - r, 12, 1.5, 2, "#000000"); rect(g, 20 - r, 12, 1.5, 2, "#000000");
  })),
  sousMarin: () => images(4, (i) => dessiner(40, 20, (g) => {
    ovale(g, 18, 12, 16, 7, "#ffcf33"); rect(g, 14, 2, 8, 5, "#ffcf33"); rect(g, 17, 0, 2, 3, "#6b6b6b");
    [10, 18, 26].forEach((x) => { rond(g, x, 12, 2.5, "#2c6f9a"); rond(g, x - 0.5, 11.5, 1, "#bfeaf2"); });
    const p = i % 2 ? 3 : 1;
    rect(g, 1, 12 - p, 2, p * 2, "#6b6b6b");
    g.fillStyle = "#fff6b066"; g.beginPath(); g.moveTo(34, 12); g.lineTo(40, 6); g.lineTo(40, 18); g.fill();
  })),
  bulle: () => [dessiner(6, 6, (g) => { anneau(g, 3, 3, 2.3, 2.3, "#cfefff", 1); rect(g, 2, 1, 1, 1, "#ffffff"); })],
  mammouth: () => images(4, (i) => dessiner(48, 40, (g) => {
    const p = [0, 2, 0, -2][i];
    const c = "#ffd24a", f = "#ff9a3c";
    rect(g, 10, 28, 5, 12 + (p > 0 ? -1 : 0), f); rect(g, 30, 28, 5, 12 + (p < 0 ? -1 : 0), f);
    rect(g, 16, 28, 5, 12 + (p < 0 ? -1 : 0), c); rect(g, 36, 28, 5, 12 + (p > 0 ? -1 : 0), c);
    ovale(g, 24, 20, 18, 12, c); ovale(g, 18, 12, 10, 7, f);
    ovale(g, 40, 16, 7, 8, c); rect(g, 43, 20, 3, 14, c); rect(g, 42, 33, 4, 2, c);
    trait(g, 38, 23, 46, 28, "#ffffff", 2);
    for (let k = 0; k < 6; k++) rect(g, 10 + k * 5, 26, 1, 4, f);
    rect(g, 41, 13, 2, 2, "#ffffff");
  })),

  // --- 2041-2046 : football sur la Lune, coupe du monde du doute ---
  terre: () => images(16, (i, n) => dessiner(48, 48, (g) => {
    rond(g, 24, 24, 22, "#2f74d0");
    g.save(); g.beginPath(); g.arc(24, 24, 22, 0, Math.PI * 2); g.clip();
    [[0, -8, 9, 6], [14, 6, 7, 10], [-12, 9, 6, 7], [24, -12, 8, 4], [6, 16, 10, 3]].forEach(([x, y, rx, ry]) => {
      const dx = ((x + (i / n) * 48 + 24) % 48) - 24;
      ovale(g, 24 + dx, 24 + y, rx, ry, "#4fb85a");
    });
    ovale(g, 24, 4, 14, 3, "#ffffff"); ovale(g, 24, 44, 12, 3, "#ffffff");
    g.restore();
    rond(g, 32, 30, 15, "#00000033");
  })),
  astronaute: () => images(2, (i) => dessiner(20, 28, (g) => {
    rect(g, 4, 10, 12, 11, "#f4f4ee"); rect(g, 2, 11 - i * 2, 3, 8, "#f4f4ee"); rect(g, 15, 11 + i * 2, 3, 8, "#f4f4ee");
    rect(g, 5, 21, 4, 7, "#e4e4de"); rect(g, 11, 21, 4, 7, "#e4e4de");
    rond(g, 10, 6, 6, "#f4f4ee"); ovale(g, 10, 6, 4, 3.5, "#2f74d0"); rect(g, 8, 4, 2, 1, "#bfeaf2");
    rect(g, 7, 13, 6, 3, "#c22e2e");
  })),
  trophee: () => images(8, (i, n) => dessiner(32, 40, (g) => {
    const brillance = Math.sin((i / n) * Math.PI * 2);
    rect(g, 8, 34, 16, 6, "#6b4425"); rect(g, 12, 26, 8, 8, "#c99a35");
    ovale(g, 16, 12, 12, 12, "#e8b04a"); rect(g, 4, 0, 24, 12, "#e8b04a");
    anneau(g, 4, 10, 4, 6, "#e8b04a", 2); anneau(g, 28, 10, 4, 6, "#e8b04a", 2);
    rect(g, 7 + brillance * 3, 2, 2, 14, "#fff1b0");
    g.fillStyle = "#1d1b2e"; g.font = "bold 16px monospace"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("?", 16, 11);
  })),
  poissonAvril: () => images(4, (i) => dessiner(20, 12, (g) => {
    g.save(); g.translate(10, 6); g.rotate((i / 4) * Math.PI * 2); g.translate(-10, -6);
    g.fillStyle = "#8a5a32"; g.beginPath(); g.moveTo(4, 6); g.lineTo(0, 1); g.lineTo(0, 11); g.fill();
    ovale(g, 11, 6, 8, 4.5, "#a56d3e"); rond(g, 15.5, 5, 1.2, "#000000");
    g.restore();
  })),
};

// Cache : chaque objet n'est dessiné qu'une seule fois
const cache = {};
export function imagesObjet(nom) {
  if (!DESSINS[nom]) throw new Error(`Objet de décor inconnu : "${nom}" (voir salle3d/objets.js)`);
  cache[nom] ??= DESSINS[nom]().map(texture);
  return cache[nom];
}
