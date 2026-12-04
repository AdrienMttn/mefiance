// =====================================================================
//  SALLE BONUS : "LA COURSE DU TEMPS"  (fichier à personnaliser)
//  Le pingouin court à travers les 8 époques du musée, de 2006 à 2046.
//  Ici : les réglages du jeu, le décor et les obstacles de chaque époque.
//
//  Les époques suivent l'ordre des périodes de config.js. Le décor d'une
//  époque est choisi d'après le "theme" de sa période (DECORS ci-dessous).
// =====================================================================

import { nouveauCanvas } from "../pixelart.js";

export const REGLAGES_COURSE = {
  vitesseDepart: 200,     // pixels par seconde
  acceleration: 5,        // gain de vitesse par seconde
  vitesseMax: 560,
  gravite: 1800,          // pixels par seconde²
  forceSaut: 470,         // vitesse au départ d'un saut
  forceDoubleSaut: 400,   // second saut, en l'air
  planeur: 0.5,           // gravité réduite tant qu'on garde la touche de saut enfoncée
  pixelsParMetre: 12,     // pour afficher la distance en mètres
  metresParEpoque: 250,   // distance à parcourir pour passer à l'époque suivante
  airApres: 120,          // les obstacles volants arrivent après ces mètres
  chanceSablier: 0.35,    // chance qu'un sablier bonus apparaisse entre deux obstacles
  pointsSablier: 25,      // mètres bonus par sablier ramassé
};

// ---------------------------------------------------------------------
//  DÉCORS PAR THÈME
//   ciel     : dégradé [haut, bas]          etoiles : ciel étoilé
//   loin     : silhouette du fond (défile lentement)   { forme, couleur }
//   pres     : silhouette du milieu (défile plus vite) { forme, couleur }
//   sol      : [couleur du sol, couleur des détails]
//   obstacles: noms des dessins de OBSTACLES (plus bas)
//   volants  : obstacles en l'air (à éviter en glissant ou en restant au sol)
//  Formes disponibles : ville, domes, montagnes, colonnes, antennes,
//  collines, eoliennes, tribunes, arbres, icebergs, banquise, algues,
//  coraux, crateres, tours
// ---------------------------------------------------------------------
export const DECORS = {
  laboratoire: {
    ciel: ["#8fc8f0", "#e8f6ff"], loin: { forme: "ville", couleur: "#b4c4d6" }, pres: { forme: "domes", couleur: "#8496ae" },
    sol: ["#c9c2b0", "#a9a290"], obstacles: ["becher", "fiole"], volants: ["atome"],
  },
  connaissances: {
    ciel: ["#ff9f5a", "#ffe3b0"], loin: { forme: "montagnes", couleur: "#d0906c" }, pres: { forme: "colonnes", couleur: "#a8684a" },
    sol: ["#b08a5a", "#8a6a40"], obstacles: ["livres", "globe"], volants: ["ampoule"],
  },
  univers: {
    ciel: ["#0b1030", "#2a2f6a"], etoiles: true, loin: { forme: "montagnes", couleur: "#262b52" }, pres: { forme: "antennes", couleur: "#454a80" },
    sol: ["#3a3a5a", "#2a2a44"], obstacles: ["virus", "fusee"], volants: ["meteore"],
  },
  energie: {
    ciel: ["#6cc8ff", "#d8f4ff"], loin: { forme: "collines", couleur: "#86c486" }, pres: { forme: "eoliennes", couleur: "#eef4f4" },
    sol: ["#5aa060", "#3f8045"], obstacles: ["baril", "panneau"], volants: ["mouette"],
  },
  stade: {
    ciel: ["#4aa8ff", "#bfe3ff"], loin: { forme: "tribunes", couleur: "#6a7a9a" }, pres: { forme: "arbres", couleur: "#2f7a3a" },
    sol: ["#46aa50", "#ffffff"], obstacles: ["plot", "ballon"], volants: ["drone"],
  },
  antarctique: {
    ciel: ["#05061a", "#24356a"], etoiles: true, loin: { forme: "icebergs", couleur: "#9cbcd8" }, pres: { forme: "banquise", couleur: "#dceefa" },
    sol: ["#eef6fa", "#c9dde8"], obstacles: ["glacon", "bonhomme"], volants: ["flocon"],
  },
  ocean: {
    ciel: ["#0a2c3a", "#1d6f8c"], loin: { forme: "algues", couleur: "#0f4a58" }, pres: { forme: "coraux", couleur: "#1f6a78" },
    sol: ["#c9b27c", "#a88e5c"], obstacles: ["corail", "rocher"], volants: ["meduse"],
  },
  lune: {
    ciel: ["#000000", "#0b0b1e"], etoiles: true, terre: true, loin: { forme: "crateres", couleur: "#4a4a58" }, pres: { forme: "tours", couleur: "#6a6a80" },
    sol: ["#9a9aa2", "#78787f"], obstacles: ["rocherLunaire", "drapeau"], volants: ["satellite"],
  },
};
export const DECOR_PAR_DEFAUT = DECORS.laboratoire;

// ---------------------------------------------------------------------
//  OBSTACLES : petits dessins pixel art (affichés 2 fois plus grands)
//  Chaque caractère est un pixel, sa couleur est donnée par la palette.
//  Plusieurs dessins = animation. "roule": true = l'obstacle tourne.
// ---------------------------------------------------------------------
export const OBSTACLES = {
  becher: { palette: { k: "#3a4a5a", v: "#bfeaf2", g: "#5fd47a", w: "#ffffff" }, images: [[
    ".kkkkkk.", "..kvvk..", "..kvvk..", "..kvvk..", ".kvvvvk.", ".kvwvvk.", "kvvvvvvk", "kggggggk", "kgggwggk", "kggggggk", "kggggggk", ".kkkkkk.",
  ]] },
  fiole: { palette: { k: "#3a4a5a", c: "#c4cad4", r: "#ff5a7a", w: "#ffffff" }, images: [[
    ".cccc.", ".kkkk.", "..kk..", "..kk..", "..kk..", "..kk..", ".kwrk.", "krrrrk", "krwrrk", "krrrrk", "krrrrk", "krrrrk", "krrrrk", ".kkkk.",
  ]] },
  atome: { palette: { b: "#7fc4ff", r: "#ff5a5a", y: "#ffe66b" }, images: [
    ["...bbbbb...", "..b.....b..", ".b...y...b.", "b.........b", "b...rrr...b", "by..rrr..yb", "b...rrr...b", "b.........b", ".b.......b.", "..b..y..b..", "...bbbbb..."],
    ["...bbbbb...", "..by....b..", ".b.......b.", "b.........b", "b...rrr...b", "b...rrr...b", "b...rrr...b", "b........yb", ".b.......b.", "..b.....b..", "...bbbbb..."],
  ] },
  livres: { palette: { r: "#c22e2e", b: "#2c6f9a", v: "#2f7a3a", y: "#f2c14e", w: "#f4f0e0" }, images: [[
    "..rrrrrrrr..", "..rwwwwwwr..", "..rrrrrrrr..", ".bbbbbbbbbb.", ".bwwwwwwwwb.", ".bbbbbbbbbb.", "vvvvvvvvvvvv", "vwwwwwwwwwwv", "vvvvyyvvvvvv", "yyyyyyyyyy..", "ywwwwwwwwwy.", "yyyyyyyyyyy.",
  ]] },
  globe: { palette: { b: "#2f74d0", v: "#4fb85a", k: "#6b4425", y: "#f2c14e" }, images: [[
    "...bbbb...", "..bbvvbb..", ".bvvvbbbb.", ".bbvvbbvb.", ".bbbbbvvb.", "..bbbbbb..", "...bbbb...", "....kk....", "....kk....", "..yyyyyy..",
  ]] },
  ampoule: { palette: { y: "#ffe66b", w: "#ffffff", c: "#9aa2b0", k: "#5a5a6a" }, images: [[
    "..yyyy..", ".yywwyy.", "yywwyyyy", "yywyyyyy", "yyyyyyyy", ".yyyyyy.", "..yyyy..", "..cccc..", "..kkkk..", "..cccc..", "...kk...",
  ]] },
  virus: { roule: true, palette: { r: "#e84a4a", g: "#9aa2b0", w: "#c4cad4" }, images: [[
    "....r.....", ".r..r..r..", "..rgggggr.", ".rgwggggr.", "rrggggggrr", ".rggggggr.", ".rggggggr.", "..rgggggr.", ".r..r..r..", ".....r....",
  ]] },
  fusee: { palette: { w: "#f4f4ee", r: "#d9534f", b: "#2c6f9a", o: "#ff9a3c", y: "#ffe66b" }, images: [
    ["...r...", "..rrr..", "..www..", "..wbw..", "..www..", "..www..", ".rwwwr.", "rrwwwrr", "r.ooo.r", "..yoy..", "...y..."],
    ["...r...", "..rrr..", "..www..", "..wbw..", "..www..", "..www..", ".rwwwr.", "rrwwwrr", "r.ooo.r", "..ooo..", "..yyy.."],
  ] },
  meteore: { palette: { o: "#ff9a3c", y: "#ffe66b", k: "#6a4a3a", g: "#8a6a5a" }, images: [[
    "yo.o..........", ".yooo.oo..kkk.", "..yyoooo.kgkkk", ".yooo.oo.kkkgk", "yo.o.....kkkkk", "..........kkk.",
  ]] },
  baril: { palette: { y: "#e8c547", k: "#2b2d3a", g: "#5a5a6a" }, images: [[
    ".gggggg.", "gyyyyyyg", "gyykkyyg", "gykyykyg", "gyykkyyg", "gggggggg", "gyyyyyyg", "gyyyyyyg", "gyyyyyyg", ".gggggg.",
  ]] },
  panneau: { palette: { b: "#2f74d0", c: "#7fc4ff", g: "#9aa2b0" }, images: [[
    "bcbbcbbcbbcbbc", "bbbbbbbbbbbbbb", "bcbbcbbcbbcbbc", "bbbbbbbbbbbbbb", ".....gggg.....", "......gg......", "......gg......", "....gggggg....",
  ]] },
  mouette: { palette: { w: "#ffffff", g: "#9aa2b0", o: "#ff9a3c", k: "#2b2d3a" }, images: [
    ["gg........gg", ".ggg....ggg.", "...gwwwwg...", "....wwkwwo..", ".....ww.....", "............"],
    ["............", "............", "...gwwwwg...", "..ggwwkwwo..", ".gg..ww..gg.", "g..........g"],
  ] },
  plot: { palette: { o: "#ff7a1a", w: "#ffffff", k: "#3a3a3a" }, images: [[
    "...oo...", "...oo...", "..oooo..", "..wwww..", "..oooo..", ".oooooo.", ".wwwwww.", ".oooooo.", "oooooooo", "kkkkkkkk",
  ]] },
  ballon: { roule: true, palette: { w: "#ffffff", k: "#1d1b2e" }, images: [[
    "..wwww..", ".wwkkww.", "wwwkkwww", "wkwwwwkw", "wkwwwwkw", "wwwkkwww", ".wwkkww.", "..wwww..",
  ]] },
  drone: { palette: { g: "#5a6070", c: "#c4cad4", r: "#ff5a5a" }, images: [
    ["cccc....cccc", "..g......g..", "..gggggggg..", "...ggrrgg...", "....gggg...."],
    ["..cccccccc..", "..g......g..", "..gggggggg..", "...gg..gg...", "....gggg...."],
  ] },
  glacon: { palette: { c: "#bfe3f3", w: "#ffffff", b: "#8ab8d4" }, images: [[
    "bbbbbbbbbbbb", "bwwcccccccbb", "bwcccccccccb", "bccccccccccb", "bcccccwccccb", "bccccccccccb", "bcccccccccbb", "bccccccccccb", "bccccccccccb", "bbbbbbbbbbbb",
  ]] },
  bonhomme: { palette: { w: "#ffffff", b: "#c9dde8", k: "#1d1b2e", o: "#ff9a3c", r: "#d9534f" }, images: [[
    "...kkk...", "..kkkkk..", "...www...", "..wkwkw..", "..wwoow..", "...www...", ".rrrrrrr.", "..wwkww..", ".wwwwwww.", ".wwwkwwww", ".wwwwwwwb", "..wwwwwb.", "...bbbb..",
  ]] },
  flocon: { palette: { w: "#ffffff", c: "#bfe3f3" }, images: [[
    "....w....", ".w..w..w.", "..w.w.w..", "...ccc...", "wwwcwcwww", "...ccc...", "..w.w.w..", ".w..w..w.", "....w....",
  ]] },
  corail: { palette: { r: "#ff6f61", p: "#ff8fb1", y: "#ffb347" }, images: [[
    "r...p...r.", "r..pp..rr.", "rr.p..rr..", ".rrp.rr..y", "..rrrr..yy", "...rr..yy.", "...rr.yy..", "...rryy...", "...rry....", "..rrrrr...", ".rrrrrrr..", "rrrrrrrrr.",
  ]] },
  rocher: { palette: { g: "#4a6a74", c: "#6a8a94", k: "#2a4048" }, images: [[
    "....gggg....", "..ggcccgg...", ".gccggggggg.", "gcggggggkgg.", "gggggggkkggg", "ggkggggggggk", "kgggggggggkk", ".kkkkkkkkkk.",
  ]] },
  meduse: { palette: { p: "#ff8fb1", w: "#ffd0e0", m: "#c86dd7" }, images: [
    ["..pppp...", ".pwwppp..", "ppppppppp", "ppppppppp", "m.m.m.m.m", "m.m.m.m.m", ".m.m.m.m.", ".m...m...", "m...m...."],
    ["..pppp...", ".pwwppp..", "ppppppppp", "ppppppppp", "m.m.m.m.m", ".m.m.m.m.", ".m.m.m.m.", "..m...m..", "...m...m."],
  ] },
  rocherLunaire: { palette: { g: "#8a8a92", c: "#b4b4bc", k: "#5a5a62" }, images: [[
    "...gggggg...", ".ggccgggggg.", "gccgggkggggg", "ggggggkkgggg", "gggkggggggkg", ".kkkkkkkkkk.",
  ]] },
  drapeau: { palette: { g: "#c4cad4", r: "#d9534f", w: "#ffffff", b: "#2c6f9a" }, images: [
    ["g.......", "grrrrrw.", "gwwwwww.", "gbbbbbbw", "grrrrrrw", "g.......", "g.......", "g.......", "g.......", "g.......", "g.......", "g.......", "g.......", "g.......", "gg......", "ggg....."],
    ["g.......", "grrrrrr.", "gwwwwwww", "gbbbbbb.", "grrrrrrw", "g.......", "g.......", "g.......", "g.......", "g.......", "g.......", "g.......", "g.......", "g.......", "gg......", "ggg....."],
  ] },
  satellite: { palette: { b: "#2f74d0", c: "#7fc4ff", g: "#c4cad4", y: "#f2c14e" }, images: [[
    "bcbc..y..bcbc.", "cbcb.ggg.cbcb.", "bcbcgggggbcbc.", "cbcb.ggg.cbcb.", "bcbc.....bcbc.", "......g.......",
  ]] },
};

// Sablier bonus (à ramasser)
export const SABLIER = { palette: { y: "#f2c14e", k: "#8a5a32", s: "#ffe6a0", w: "#ffffff" }, images: [
  ["kkkkkkk", ".ysssy.", "..yss..", "...s...", "..y.y..", ".ysssy.", "kkkkkkk"],
  ["kkkkkkk", ".y...y.", "..yws..", "...s...", "..ysy..", ".ysssy.", "kkkkkkk"],
] };

// Pingouin qui glisse sur le ventre (16 x 8)
export const PINGOUIN_GLISSE = { palette: { k: "#1d1b2e", w: "#f4f4ee", b: "#0b0b12", o: "#f2a03d" }, images: [[
  "....kkkkkkk.....", "..kkkkkkkkkkkk..", ".kkkkkkkkkkwbkoo", "kkkkkkkkkkkkkkoo", "oowwwwwwwwwwkkk.", ".wwwwwwwwwwwkk..", "..kkkkkkkkkkk...", "................",
]] };

// =====================================================================
//  DESSIN (pas besoin de modifier pour personnaliser)
// =====================================================================
function feuille({ palette, images }) {
  const l = Math.max(...images.flat().map((x) => x.length)), h = Math.max(...images.map((i) => i.length));
  const c = nouveauCanvas(l * images.length, h);
  const g = c.getContext("2d");
  images.forEach((img, n) => img.forEach((ligne, y) => [...ligne].forEach((car, x) => {
    if (!palette[car]) return;
    g.fillStyle = palette[car];
    g.fillRect(n * l + x, y, 1, 1);
  })));
  return { canvas: c, images: images.length };
}

function hasard(graine) {
  let s = graine;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

// Silhouettes de paysage : bandes de 480 pixels qui se répètent sans couture
const L = 480;
const FORMES = {
  ville: (g, h, r) => { for (let x = 0; x < L; x += 18 + ((r() * 14) | 0)) { const bh = 30 + r() * (h - 40); g.fillRect(x, h - bh, 16, bh); } },
  domes: (g, h, r) => {
    for (let x = 20; x < L; x += 90 + ((r() * 40) | 0)) {
      const rr = 18 + r() * 14; g.beginPath(); g.arc(x, h - 16, rr, Math.PI, 0); g.fill(); g.fillRect(x - rr, h - 16, rr * 2, 16);
      g.fillRect(x + rr + 8, h - 50, 6, 50);
    }
  },
  montagnes: (g, h, r) => {
    g.beginPath(); g.moveTo(0, h);
    const pics = [];
    for (let x = 0; x <= L; x += 60) pics.push([x, h - 20 - r() * (h - 30)]);
    pics[pics.length - 1][1] = pics[0][1];
    pics.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(L, h); g.fill();
  },
  colonnes: (g, h) => {
    for (let x = 10; x < L; x += 60) { g.fillRect(x, h - 56, 12, 56); g.fillRect(x - 3, h - 60, 18, 5); g.fillRect(x - 3, h - 5, 18, 5); }
    g.fillRect(0, h - 66, L, 6);
  },
  antennes: (g, h, r) => {
    for (let x = 30; x < L; x += 120 + ((r() * 30) | 0)) {
      g.fillRect(x - 2, h - 40, 4, 40);
      g.beginPath(); g.ellipse(x, h - 44, 22, 10, -0.5, 0, Math.PI); g.fill();
    }
  },
  collines: (g, h) => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= L; x += 4) g.lineTo(x, h - 30 - 18 * Math.sin((x / L) * Math.PI * 4) - 10 * Math.sin((x / L) * Math.PI * 10)); g.lineTo(L, h); g.fill(); },
  eoliennes: (g, h) => {
    for (let x = 40; x < L; x += 110) {
      g.fillRect(x - 1, h - 70, 3, 70); g.fillRect(x - 1, h - 72, 3, 3);
      [[0, -26], [22, 13], [-22, 13]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(x, h - 71); g.lineTo(x + dx, h - 71 + dy); g.lineWidth = 3; g.strokeStyle = g.fillStyle; g.stroke(); });
    }
  },
  tribunes: (g, h) => { for (let i = 0; i < 5; i++) g.fillRect(0, h - 14 - i * 12, L, 12 - (i % 2)); for (let x = 60; x < L; x += 160) { g.fillRect(x, h - 110, 4, 50); g.fillRect(x - 10, h - 116, 24, 8); } },
  arbres: (g, h, r) => {
    for (let x = 10; x < L; x += 50 + ((r() * 30) | 0)) {
      const t = 30 + r() * 20; g.fillRect(x - 2, h - 14, 4, 14);
      g.beginPath(); g.arc(x, h - 14 - t / 2, t / 2, 0, Math.PI * 2); g.fill();
    }
  },
  icebergs: (g, h, r) => {
    for (let x = 0; x < L; x += 100 + ((r() * 30) | 0)) {
      const p = 30 + r() * 50; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 20, h - p); g.lineTo(x + 45, h - p + 12); g.lineTo(x + 70, h); g.fill();
    }
  },
  banquise: (g, h) => { g.fillRect(0, h - 20, L, 20); for (let x = 0; x < L; x += 40) g.fillRect(x, h - 26 - (x % 80 ? 0 : 6), 30, 8); },
  algues: (g, h, r) => {
    g.lineWidth = 4; g.strokeStyle = g.fillStyle;
    for (let x = 6; x < L; x += 16 + ((r() * 10) | 0)) {
      const t = 40 + r() * (h - 50); g.beginPath(); g.moveTo(x, h);
      for (let y = 0; y < t; y += 6) g.lineTo(x + Math.sin(y / 9 + x) * 5, h - y); g.stroke();
    }
  },
  coraux: (g, h, r) => {
    for (let x = 10; x < L; x += 40 + ((r() * 20) | 0)) {
      g.fillRect(x, h - 30, 6, 30); g.fillRect(x - 10, h - 24, 10, 4); g.fillRect(x - 12, h - 40, 4, 20); g.fillRect(x + 6, h - 18, 10, 4); g.fillRect(x + 14, h - 34, 4, 20);
    }
  },
  crateres: (g, h) => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= L; x += 4) g.lineTo(x, h - 24 - 10 * Math.sin((x / L) * Math.PI * 6) - 6 * Math.abs(Math.sin((x / L) * Math.PI * 14))); g.lineTo(L, h); g.fill(); },
  tours: (g, h, r) => {
    for (let x = 20; x < L; x += 70 + ((r() * 30) | 0)) {
      const t = 50 + r() * (h - 60); g.fillRect(x, h - t, 14, t); g.beginPath(); g.arc(x + 7, h - t, 10, Math.PI, 0); g.fill();
      g.fillRect(x + 6, h - t - 22, 2, 12);
    }
  },
};

function bande(forme, couleur, hauteur, graine) {
  const c = nouveauCanvas(L, hauteur);
  const g = c.getContext("2d");
  g.fillStyle = couleur;
  (FORMES[forme] || FORMES.collines)(g, hauteur, hasard(graine));
  // Pixels nets
  const img = g.getImageData(0, 0, L, hauteur);
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] > 110 ? 255 : 0;
  g.putImageData(img, 0, 0);
  return c;
}

function ciel(decor, largeur, hauteur) {
  const c = nouveauCanvas(largeur, hauteur);
  const g = c.getContext("2d");
  const d = g.createLinearGradient(0, 0, 0, hauteur);
  d.addColorStop(0, decor.ciel[0]); d.addColorStop(1, decor.ciel[1]);
  g.fillStyle = d; g.fillRect(0, 0, largeur, hauteur);
  if (decor.etoiles) {
    const r = hasard(5);
    for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.2 ? "#ffe6a0" : "#ffffff"; g.fillRect((r() * largeur) | 0, (r() * hauteur * 0.7) | 0, 1, 1); }
  }
  if (decor.terre) {
    g.fillStyle = "#2f74d0"; g.beginPath(); g.arc(380, 50, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#4fb85a"; g.fillRect(368, 40, 12, 8); g.fillRect(384, 52, 10, 10);
  }
  return c;
}

// Sol : une tuile de 32 x 64 répétée
function sol([fond, detail]) {
  const c = nouveauCanvas(32, 64);
  const g = c.getContext("2d");
  g.fillStyle = fond; g.fillRect(0, 0, 32, 64);
  g.fillStyle = detail; g.fillRect(0, 0, 32, 2);
  [[4, 10], [20, 18], [10, 30], [26, 40], [6, 52]].forEach(([x, y]) => g.fillRect(x, y, 3, 2));
  return c;
}

// Nom des sprites d'un thème
export const nomsDecor = (theme) => ({ ciel: `course-ciel-${theme}`, loin: `course-loin-${theme}`, pres: `course-pres-${theme}`, sol: `course-sol-${theme}` });

export function chargerSpritesCourse(largeurEcran, hauteurEcran) {
  Object.entries({ ...DECORS }).forEach(([theme, decor], i) => {
    const n = nomsDecor(theme);
    loadSprite(n.ciel, ciel(decor, largeurEcran, hauteurEcran));
    loadSprite(n.loin, bande(decor.loin.forme, decor.loin.couleur, 120, 11 + i));
    loadSprite(n.pres, bande(decor.pres.forme, decor.pres.couleur, 90, 31 + i));
    loadSprite(n.sol, sol(decor.sol));
  });
  Object.entries(OBSTACLES).forEach(([nom, o]) => {
    const f = feuille(o);
    loadSprite(`course-${nom}`, f.canvas, { sliceX: f.images });
  });
  const s = feuille(SABLIER);
  loadSprite("course-sablier", s.canvas, { sliceX: s.images });
  loadSprite("course-glisse", feuille(PINGOUIN_GLISSE).canvas);
}

// Taille (en pixels, avant agrandissement) de la première image d'un obstacle
export function tailleObstacle(nom) {
  const img = OBSTACLES[nom].images[0];
  return { l: Math.max(...img.map((x) => x.length)), h: img.length };
}
