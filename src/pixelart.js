// =====================================================================
//  PIXEL ART
//  Tous les graphismes du jeu sont dessinés ici, pixel par pixel,
//  dans des <canvas>. Aucun fichier image n'est nécessaire.
//  Pour remplacer un graphisme par votre propre fichier PNG, il suffit
//  de changer l'appel loadSprite correspondant en bas de ce fichier,
//  par exemple : loadSprite("mur", "sprites/mur.png");
// =====================================================================

// Crée un canvas vide de la taille voulue
export function nouveauCanvas(largeur, hauteur) {
  const c = document.createElement("canvas");
  c.width = largeur;
  c.height = hauteur;
  return c;
}

// Dessine un motif décrit en texte : chaque caractère = un pixel,
// sa couleur est donnée par la palette ("." = transparent).
function dessinerMotif(ctx, lignes, palette, dx = 0, dy = 0) {
  lignes.forEach((ligne, y) => {
    [...ligne].forEach((car, x) => {
      const couleur = palette[car];
      if (!couleur) return;
      ctx.fillStyle = couleur;
      ctx.fillRect(dx + x, dy + y, 1, 1);
    });
  });
}

// ---------------------------------------------------------------------
//  LE PINGOUIN (16 x 16 pixels, 9 images)
//  Images 0-2 : vers le bas  (repos, pas A, pas B)
//  Images 3-5 : vers le haut (repos, pas A, pas B)
//  Images 6-8 : de côté, vers la droite (retourné pour aller à gauche)
// ---------------------------------------------------------------------
const PALETTE_PINGOUIN = {
  k: "#1d1b2e", // plumes noires
  g: "#3d3b60", // reflets
  w: "#f4f4ee", // ventre blanc
  b: "#0b0b12", // pupille
  o: "#f2a03d", // bec et pattes
};

// Palette dorée utilisée pour la statue du hall
const PALETTE_STATUE = {
  k: "#a8761f", g: "#c99a35", w: "#f6d66b", b: "#5a3e10", o: "#e8b04a",
};

const CORPS_BAS = [
  "................",
  ".....kkkkkk.....",
  "....kkkkkkkk....",
  "...kkkkkkkkkk...",
  "...kkwwkkwwkk...",
  "...kkwbkkbwkk...",
  "...kkkkookkkk...",
  "..kkkkwoowkkkk..",
  "..kkkwwwwwwkkk..",
  ".kkkwwwwwwwwkkk.",
  "..k.kwwwwwwk.k..",
  "....kwwwwwwk....",
  "....kkwwwwkk....",
  ".....kkkkkk.....",
];
const CORPS_HAUT = [
  "................",
  ".....kkkkkk.....",
  "....kkkkkkkk....",
  "...kkkggggkkk...",
  "...kkggggggkk...",
  "...kkkggggkkk...",
  "...kkkkkkkkkk...",
  "..kkkkkkkkkkkk..",
  "..kkkkkkkkkkkk..",
  ".kkkkkkkkkkkkkk.",
  "..k.kkkkkkkk.k..",
  "....kkkkkkkk....",
  "....kkkkkkkk....",
  ".....kkkkkk.....",
];
const CORPS_COTE = [
  "................",
  "......kkkkk.....",
  ".....kkkkkkk....",
  ".....kkkkkwkk...",
  ".....kkkkkbkooo.",
  ".....kkkkkkkoo..",
  "....kkkkkkwk....",
  "....kkkkkwwwk...",
  "...kkkkkkwwwk...",
  "...kkkkkkwwwwk..",
  "...kkgkkkwwwwk..",
  "....kkkkkwwwk...",
  "....kkkkkkwwk...",
  ".....kkkkkkk....",
];
// Les pattes (2 lignes) : repos, pas A, pas B
const PATTES_FACE = [
  ["....oo....oo....", "................"],
  ["....oo..........", "..........oo...."],
  ["..........oo....", "....oo.........."],
];
const PATTES_COTE = [
  [".....ooo.oo.....", "................"],
  ["....ooo.........", "..........oo...."],
  ["......oooo......", "................"],
];

export function creerFeuillePingouin(palette) {
  const c = nouveauCanvas(16 * 9, 16);
  const ctx = c.getContext("2d");
  const directions = [
    [CORPS_BAS, PATTES_FACE],
    [CORPS_HAUT, PATTES_FACE],
    [CORPS_COTE, PATTES_COTE],
  ];
  directions.forEach(([corps, pattes], d) => {
    pattes.forEach((p, i) => {
      const x = (d * 3 + i) * 16;
      dessinerMotif(ctx, corps, palette, x, 0);
      dessinerMotif(ctx, p, palette, x, 14);
    });
  });
  return c;
}

// ---------------------------------------------------------------------
//  TUILES
// ---------------------------------------------------------------------

// Parquet du hall (16 x 16)
function creerParquet() {
  const c = nouveauCanvas(16, 16);
  const ctx = c.getContext("2d");
  const teintes = ["#b98552", "#ad7a49", "#c08b57", "#a97646"];
  for (let r = 0; r < 4; r++) {
    ctx.fillStyle = teintes[r];
    ctx.fillRect(0, r * 4, 16, 4);
    ctx.fillStyle = "#8c5f38";
    ctx.fillRect(0, r * 4 + 3, 16, 1);          // joint horizontal
    ctx.fillRect((r * 5 + 3) % 16, r * 4, 1, 3); // joint vertical décalé
    ctx.fillStyle = "#cf9a64";
    ctx.fillRect((r * 7 + 9) % 16, r * 4 + 1, 2, 1); // petit reflet
  }
  return c;
}

// Dalle claire des salles (16 x 16), teintée ensuite par la couleur de la période
function creerDalle() {
  const c = nouveauCanvas(16, 16);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f2efe8";
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = "#d6d0c4";
  ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(15, 0, 1, 16);
  ctx.fillStyle = "#e4dfd5";
  ctx.fillRect(4, 5, 3, 1);
  ctx.fillRect(7, 6, 2, 1);
  ctx.fillRect(10, 10, 2, 1);
  return c;
}

// Mur en pierre vu de dessus (16 x 16)
function creerMur() {
  const c = nouveauCanvas(16, 16);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#4b405e";
  ctx.fillRect(0, 0, 16, 16);
  for (let r = 0; r < 4; r++) {
    ctx.fillStyle = "#5c4f72";
    ctx.fillRect(0, r * 4, 16, 1);               // arête éclairée
    ctx.fillStyle = "#362d45";
    ctx.fillRect(0, r * 4 + 3, 16, 1);           // joint
    const decal = r % 2 ? 4 : 12;
    ctx.fillRect(decal, r * 4, 1, 3);
    ctx.fillRect((decal + 8) % 16, r * 4, 1, 3);
  }
  return c;
}

// Porte en bois à deux battants (48 x 32)
function creerPorte() {
  const c = nouveauCanvas(48, 32);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#2e2118";            // encadrement
  ctx.fillRect(0, 0, 48, 32);
  ctx.fillStyle = "#8a5a32";            // battants
  ctx.fillRect(3, 3, 20, 29);
  ctx.fillRect(25, 3, 20, 29);
  ctx.fillStyle = "#6e4526";            // panneaux en creux
  [[6, 6], [28, 6], [6, 18], [28, 18]].forEach(([x, y]) => ctx.fillRect(x, y, 14, 10));
  ctx.fillStyle = "#a56d3e";            // reflets des panneaux
  [[6, 6], [28, 6], [6, 18], [28, 18]].forEach(([x, y]) => ctx.fillRect(x, y, 14, 1));
  ctx.fillStyle = "#f2c14e";            // poignées dorées
  ctx.fillRect(20, 17, 2, 3);
  ctx.fillRect(26, 17, 2, 3);
  return c;
}

// Plante en pot (16 x 16)
export function creerPlante() {
  const c = nouveauCanvas(16, 16);
  dessinerMotif(c.getContext("2d"), [
    "......g..g......",
    "...g..gg.gg..g..",
    "...gg.gGGgg.gg..",
    "....ggGGGGgg....",
    "..gggGGggGGggg..",
    "...ggGgggGGgg...",
    "....gggGGggg....",
    ".....ggggg......",
    ".....pppppp.....",
    "....pPPPPPPp....",
    "....pPPPPPPp....",
    ".....pPPPPp.....",
    ".....pppppp.....",
  ], { g: "#2f7a3a", G: "#4fae55", p: "#8b4a2b", P: "#b8643a" }, 0, 2);
  return c;
}

// Banc du hall (32 x 16)
function creerBanc() {
  const c = nouveauCanvas(32, 16);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#3a2a1e";
  ctx.fillRect(2, 12, 3, 4);
  ctx.fillRect(27, 12, 3, 4);
  ctx.fillStyle = "#7a4e2c";
  ctx.fillRect(0, 3, 32, 10);
  ctx.fillStyle = "#9a6538";
  ctx.fillRect(0, 3, 32, 2);
  ctx.fillRect(0, 8, 32, 1);
  return c;
}

// ---------------------------------------------------------------------
//  Chargement de tous les sprites dans KAPLAY
// ---------------------------------------------------------------------
export function chargerSpritesPixelArt() {
  const animations = {
    "bas-repos": 0,  "bas-marche": { from: 1, to: 2, loop: true, speed: 7 },
    "haut-repos": 3, "haut-marche": { from: 4, to: 5, loop: true, speed: 7 },
    "cote-repos": 6, "cote-marche": { from: 7, to: 8, loop: true, speed: 7 },
  };
  loadSprite("pingouin", creerFeuillePingouin(PALETTE_PINGOUIN), { sliceX: 9, anims: animations });
  loadSprite("statue", creerFeuillePingouin(PALETTE_STATUE), { sliceX: 9 });
  loadSprite("parquet", creerParquet());
  loadSprite("dalle", creerDalle());
  loadSprite("mur", creerMur());
  loadSprite("porte", creerPorte());
  loadSprite("plante", creerPlante());
  loadSprite("banc", creerBanc());
}
