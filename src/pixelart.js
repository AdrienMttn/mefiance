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

// accessoire (facultatif) : { bas, haut, cote } = motifs 16 x 16 dessinés
// par-dessus le corps, avec les couleurs a / A / y de la palette.
export function creerFeuillePingouin(palette, accessoire = null) {
  const c = nouveauCanvas(16 * 9, 16);
  const ctx = c.getContext("2d");
  const directions = [
    [CORPS_BAS, PATTES_FACE, "bas"],
    [CORPS_HAUT, PATTES_FACE, "haut"],
    [CORPS_COTE, PATTES_COTE, "cote"],
  ];
  directions.forEach(([corps, pattes, nom], d) => {
    pattes.forEach((p, i) => {
      const x = (d * 3 + i) * 16;
      dessinerMotif(ctx, corps, palette, x, 0);
      dessinerMotif(ctx, p, palette, x, 14);
      if (accessoire?.[nom]) dessinerMotif(ctx, accessoire[nom], palette, x, 0);
    });
  });
  return c;
}

// ---------------------------------------------------------------------
//  ACCESSOIRES DES VISITEURS (motifs 16 x 16 posés sur le pingouin)
//  a = couleur principale, A = couleur secondaire, y = doré
// ---------------------------------------------------------------------
const ACCESSOIRES = {
  beret: {
    bas:  [".....aaaaaa.....", "....aaaaaaaa....", "...AAAAAAAAAA..."],
    haut: [".....aaaaaa.....", "....aaaaaaaa....", "...AAAAAAAAAA..."],
    cote: ["......aaaaa.....", ".....aaaaaaa....", "....AAAAAAAAA..."],
  },
  echarpe: {
    bas:  ["", "", "", "", "", "", "", "", "...aaaaaaaaaa...", "..........aA....", "..........aA...."],
    haut: ["", "", "", "", "", "", "", "", "...aaaaaaaaaa...", ".....Aa.........", ".....Aa........."],
    cote: ["", "", "", "", "", "", "", "....aaaaaaaaa...", "...aA...........", "...aA..........."],
  },
  noeud: {
    bas:  ["", "", "", "", "", "", "", "", ".....a....a.....", ".....aaAAaa.....", ".....a....a....."],
    cote: ["", "", "", "", "", "", "", "", "..........aA....", "..........aa...."],
  },
  lunettes: {
    bas:  ["", "", "", "....aaaaaaaa....", "....a..aa..a....", "....a..aa..a....", "....aaa..aaa...."],
    cote: ["", "", ".........aaa....", "......aaaa.a....", ".........a.a....", ".........aaa...."],
  },
  casquette: {
    bas:  [".....aaaaaa.....", "....aaaaaaaa....", "....aaayyaaa....", "...AAAAAAAAAA..."],
    haut: [".....aaaaaa.....", "....aaaaaaaa....", "....aaaaaaaa....", "...aaaaaaaaaa..."],
    cote: ["......aaaaa.....", ".....aaaaaaa....", ".....aayaaaaAAA."],
  },
};

// Couleurs de plumage des visiteurs
const PLUMAGES = [
  { k: "#1d1b2e", g: "#3d3b60", w: "#f4f4ee", b: "#0b0b12", o: "#f2a03d" }, // classique
  { k: "#2b3f66", g: "#4a6496", w: "#eef3f8", b: "#0b0b12", o: "#f2a03d" }, // manchot pygmée
  { k: "#5a4a40", g: "#7d6a5c", w: "#c9bba9", b: "#0b0b12", o: "#e0903a" }, // poussin brun
  { k: "#24222b", g: "#45424f", w: "#fff4d8", b: "#0b0b12", o: "#ffcf3a" }, // royal
];

// Couleurs des accessoires (a, A)
const TEINTES_ACCESSOIRES = [
  ["#d9534f", "#8f2a2a"], ["#3fb8c4", "#1f6f78"], ["#e8c547", "#a8862a"],
  ["#8e6bd6", "#553a99"], ["#5cb85c", "#2f7a3a"], ["#f4f4ee", "#b9b6ad"],
];

// Liste des noms de sprites visiteurs générés (pour en tirer un au hasard)
export const SPRITES_VISITEURS = [];

// ---------------------------------------------------------------------
//  SCULPTURES SUR SOCLE (16 x 30)
// ---------------------------------------------------------------------
function creerSocle(ctx) {
  ctx.fillStyle = "#3c3a48"; ctx.fillRect(1, 29, 14, 1);   // ombre
  ctx.fillStyle = "#e8e4ef"; ctx.fillRect(1, 16, 14, 4);   // dessus
  ctx.fillStyle = "#f8f6fb"; ctx.fillRect(1, 16, 14, 1);
  ctx.fillStyle = "#bdb6c9"; ctx.fillRect(2, 20, 12, 9);   // face
  ctx.fillStyle = "#a59db3"; ctx.fillRect(2, 20, 12, 1);
  ctx.fillRect(12, 20, 2, 9);
  ctx.fillStyle = "#8a8299"; ctx.fillRect(1, 27, 14, 2);   // plinthe
}

function creerSculpture(motif, palette) {
  const c = nouveauCanvas(16, 30);
  const ctx = c.getContext("2d");
  creerSocle(ctx);
  dessinerMotif(ctx, motif, palette, 0, 16 - motif.length + 1);
  return c;
}

const SCULPTURES = {
  amphore: [
    [
      "......kkkk......",
      ".....kOOOOk.....",
      "......kOOk......",
      "....kkOOOOkk....",
      "..k.kOOOOOOk.k..",
      "..kkOOkkkkOOkk..",
      "....kOkOOkOk....",
      "....kOOOOOOk....",
      "....kOkkkkOk....",
      ".....kOOOOk.....",
      "......kOOk......",
      ".....kkkkkk.....",
    ],
    { k: "#2a1a12", O: "#d8743a" },
  ],
  buste: [
    [
      "......mmmm......",
      ".....mMMMMm.....",
      ".....mMsMsm.....",
      ".....mMMMMm.....",
      "......mMMm......",
      "......mMMm......",
      "...mmmMMMMmmm...",
      "..mMMMMMMMMMMm..",
      "..mMMMMMMMMMMm..",
      "...mmmmmmmmmm...",
      ".....dddddd.....",
    ],
    { m: "#a59db3", M: "#f1eef6", s: "#8a8299", d: "#6d6a7c" },
  ],
  abstraite: [
    [
      ".........rr.....",
      "........rRRr....",
      "........rRRr....",
      ".........rr.....",
      "......bb........",
      ".....bBBb.......",
      ".....bBBbyy.....",
      "......bbyYYy....",
      ".......yYYYYy...",
      "......yYYYYYYy..",
      "......yyyyyyyy..",
      ".......dddddd...",
    ],
    { r: "#a83232", R: "#e85a4f", b: "#1f6f78", B: "#3fb8c4", y: "#a8862a", Y: "#f2c14e", d: "#6d6a7c" },
  ],
};

// ---------------------------------------------------------------------
//  DÉCORATIONS MURALES ET LUMIÈRES
// ---------------------------------------------------------------------

// Applique murale avec bougie (8 x 14, 3 images de flamme)
function creerApplique() {
  const c = nouveauCanvas(8 * 3, 14);
  const ctx = c.getContext("2d");
  const flammes = [
    ["...y....", "..yY....", "..YWy...", "..yWy..."],
    ["....y...", "...yY...", "..yWY...", "..yWy..."],
    ["........", "...y....", "..yYy...", "..yWy..."],
  ];
  flammes.forEach((f, i) => {
    const dx = i * 8;
    dessinerMotif(ctx, f, { y: "#f2a03d", Y: "#ffd75e", W: "#fffbe6" }, dx, 0);
    dessinerMotif(ctx, [
      "...ww...",
      "...ww...",
      "...ww...",
      "..gggg..",
      ".gGGGGg.",
      "..gGGg..",
      "...gg...",
      "...gg...",
      "..gGGg..",
      "...gg...",
    ], { w: "#f4efe0", g: "#a8761f", G: "#f2c14e" }, dx, 4);
  });
  return c;
}

// Halo lumineux en paliers (style pixel), posé sous les appliques
function creerHalo(rayon) {
  const taille = rayon * 2;
  const c = nouveauCanvas(taille, taille);
  const ctx = c.getContext("2d");
  const paliers = [[1, 0.10], [0.72, 0.16], [0.45, 0.24]];
  for (let y = 0; y < taille; y++) {
    for (let x = 0; x < taille; x++) {
      const d = Math.hypot(x + 0.5 - rayon, (y + 0.5 - rayon) * 1.6) / rayon; // ellipse aplatie
      let a = 0;
      paliers.forEach(([r, alpha]) => { if (d <= r) a = alpha; });
      if (!a) continue;
      ctx.fillStyle = `rgba(255, 214, 120, ${a})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

// Bannière suspendue avec un sablier (16 x 32), couleur d'une période
function creerBanniere(couleur) {
  const c = nouveauCanvas(16, 32);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#a8761f"; ctx.fillRect(0, 1, 16, 2);      // tringle
  ctx.fillStyle = "#f2c14e"; ctx.fillRect(0, 1, 16, 1);
  ctx.fillRect(0, 0, 2, 4); ctx.fillRect(14, 0, 2, 4);       // embouts
  ctx.fillStyle = couleur; ctx.fillRect(2, 3, 12, 24);        // tissu
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(11, 3, 3, 24); // pli ombré
  ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.fillRect(2, 3, 2, 24);
  // pointe en V
  ctx.fillStyle = couleur;
  for (let i = 0; i < 4; i++) { ctx.fillRect(2 + i, 27 + i, 6 - i, 1); ctx.fillRect(8, 27 + i, 6 - i, 1); }
  ctx.fillStyle = "#f2c14e";                                  // bordure dorée
  ctx.fillRect(2, 5, 12, 1); ctx.fillRect(2, 25, 12, 1);
  dessinerMotif(ctx, [                                        // sablier
    "yyyyyy",
    ".wSSw.",
    "..wS..",
    "..Sw..",
    ".wSSw.",
    "yyyyyy",
  ], { y: "#f2c14e", w: "#fffbe6", S: "#e8c547" }, 5, 11);
  return c;
}

// Poteau doré pour cordon de sécurité (6 x 14)
function creerPoteau() {
  const c = nouveauCanvas(6, 14);
  dessinerMotif(c.getContext("2d"), [
    "..YY..",
    ".YyyY.",
    "..yy..",
    "..Yy..",
    "..Yy..",
    "..Yy..",
    "..Yy..",
    "..Yy..",
    "..Yy..",
    "..Yy..",
    "..Yy..",
    ".yyyy.",
    "YYYYyy",
    ".kkkk.",
  ], { Y: "#f6d66b", y: "#a8761f", k: "#2b1d12" });
  return c;
}

// Bulles de pensée des visiteurs (12 x 12, 4 images : ! ? cœur ...)
function creerBulles() {
  const c = nouveauCanvas(12 * 4, 12);
  const ctx = c.getContext("2d");
  const bulle = [
    ".bbbbbbbbbb.",
    "bwwwwwwwwwwb",
    "bwwwwwwwwwwb",
    "bwwwwwwwwwwb",
    "bwwwwwwwwwwb",
    "bwwwwwwwwwwb",
    "bwwwwwwwwwwb",
    "bwwwwwwwwwwb",
    ".bbbwwbbbbb.",
    "...bwb......",
    "...bb.......",
  ];
  const symboles = [
    ["", "", ".....rr", ".....rr", ".....rr", ".....rr", "", ".....rr"],
    ["", "", "....kkk", "...k...k", "......k", ".....k", "", ".....k"],
    ["", "", "...rr.rr", "..rrrrrrr", "..rrrrrrr", "...rrrrr", "....rrr", ".....r"],
    ["", "", "", "", "..k..k..k", "", "", ""],
  ];
  symboles.forEach((s, i) => {
    dessinerMotif(ctx, bulle, { b: "#2b1d12", w: "#fffbe6" }, i * 12, 0);
    dessinerMotif(ctx, s, { r: "#d9534f", k: "#2b1d12" }, i * 12, 0);
  });
  return c;
}

// Petit panneau "Ne pas toucher" (16 x 16)
function creerPanneau() {
  const c = nouveauCanvas(16, 16);
  dessinerMotif(c.getContext("2d"), [
    "..pppppppppppp..",
    "..pwwwwwwwwwwp..",
    "..pwwwrrrrwwwp..",
    "..pwwrwwwwrwwp..",
    "..pwrwwkkwwrwp..",
    "..pwrwkkkkwrwp..",
    "..pwrwkkkkrrwp..",
    "..pwrwwkkrwrwp..",
    "..pwwrwwrwrwwp..",
    "..pwwwrrrrwwwp..",
    "..pwwwwwwwwwwp..",
    "..pppppppppppp..",
    ".......pp.......",
    ".......pp.......",
    "......pppp......",
    ".....pppppp.....",
  ], { p: "#3a2614", w: "#f2efe8", r: "#d9534f", k: "#2b1d12" });
  return c;
}

// ---------------------------------------------------------------------
//  TUILES
// ---------------------------------------------------------------------

// Parquet du hall (16 x 16)
export function creerParquet() {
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
export function creerMur() {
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

  // --- Visiteurs : chaque plumage x chaque accessoire, couleurs tirées au hasard ---
  SPRITES_VISITEURS.length = 0;
  const nomsAccessoires = ["beret", "echarpe", "noeud", "lunettes", null];
  PLUMAGES.forEach((plumage, p) => {
    nomsAccessoires.forEach((acc, a) => {
      const [c1, c2] = TEINTES_ACCESSOIRES[(p * 5 + a * 2) % TEINTES_ACCESSOIRES.length];
      const nom = `visiteur-${p}-${a}`;
      loadSprite(nom, creerFeuillePingouin({ ...plumage, a: c1, A: c2, y: "#f2c14e" },
        acc ? ACCESSOIRES[acc] : null), { sliceX: 9, anims: animations });
      SPRITES_VISITEURS.push(nom);
    });
  });
  loadSprite("gardien", creerFeuillePingouin({ ...PALETTE_PINGOUIN, a: "#2b3f66", A: "#14203a", y: "#f2c14e" },
    ACCESSOIRES.casquette), { sliceX: 9, anims: animations });

  // --- Décor ---
  Object.entries(SCULPTURES).forEach(([nom, [motif, palette]]) => {
    loadSprite(`sculpture-${nom}`, creerSculpture(motif, palette));
  });
  loadSprite("applique", creerApplique(), { sliceX: 3, anims: { brule: { from: 0, to: 2, loop: true, pingpong: true, speed: 6 } } });
  loadSprite("halo", creerHalo(28));
  loadSprite("poteau", creerPoteau());
  loadSprite("bulles", creerBulles(), { sliceX: 4 });
  loadSprite("panneau", creerPanneau());
}

// Les bannières dépendent des couleurs des périodes : chargées à part
export function chargerBannieres(couleurs) {
  couleurs.forEach((couleur, i) => loadSprite(`banniere-${i}`, creerBanniere(couleur)));
}

export const NOMS_SCULPTURES = Object.keys(SCULPTURES).map((n) => `sculpture-${n}`);
