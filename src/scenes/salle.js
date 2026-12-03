// =====================================================================
//  SCÈNE "salle" : une salle d'exposition pour une période
//  La salle est construite automatiquement à partir de config.js :
//  ses cadres se placent en grille, 4 par rangée.
// =====================================================================

import { REGLAGES, PERIODES, libellePeriode } from "../config.js";
import { IMAGES_EXPO, nomSpriteOeuvre } from "../images.js";
import { creerPingouin, suivreAvecCamera, afficherAide } from "../joueur.js";
import { ajouterObstacle, ajouterPlaque } from "../decor.js";
import { NOMS_SCULPTURES } from "../pixelart.js";
import { ajouterVisiteur, ajouterGardien, ajouterApplique, ajouterHalo,
  ajouterSculpture, ajouterPoussiere } from "../vie.js";

const SALLE = {
  largeurTuiles: 30,     // largeur de la salle (en tuiles)
  hauteurMin: 18,        // hauteur minimale (en tuiles)
  cadresParRangee: 4,
  visiteurs: 3,          // visiteurs qui se promènent dans la salle
  hauteurRangee: 5,      // place verticale d'une rangée de cadres (en tuiles)
};

export function sceneSalle({ indexPeriode }) {
  const T = REGLAGES.tuile;
  const periode = PERIODES[indexPeriode];
  const oeuvres = IMAGES_EXPO[indexPeriode] || [];

  // --- Dimensions de la salle selon le nombre d'images ---
  const rangees = Math.max(1, Math.ceil(oeuvres.length / SALLE.cadresParRangee));
  const L = SALLE.largeurTuiles;
  const H = Math.max(SALLE.hauteurMin, 9 + rangees * SALLE.hauteurRangee);
  const largeurCarte = L * T, hauteurCarte = H * T;
  const porteX = Math.floor(L / 2) - 1; // la porte de sortie fait 3 tuiles

  // --- Sol teinté de la couleur de la période ---
  const teinte = rgb(periode.couleur).lerp(rgb(255, 255, 255), 0.65);
  add([sprite("dalle", { tiled: true, width: largeurCarte, height: hauteurCarte }), pos(0, 0), color(teinte), z(-10)]);

  // --- Murs : 3 rangs en haut, 1 sur les côtés, 2 en bas (sauf la porte) ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < L; tx++) {
      const estMur = ty < 3 || ty >= H - 2 || tx === 0 || tx === L - 1;
      const estPorte = ty >= H - 2 && tx >= porteX && tx < porteX + 3;
      if (estMur && !estPorte) ajouterObstacle([sprite("mur"), pos(tx * T, ty * T)]);
    }
  }
  // Bandeau de couleur au pied du mur du haut + titre de la salle
  add([rect(largeurCarte - 2 * T, 3), pos(T, 3 * T - 3), color(periode.couleur), z(1)]);
  ajouterPlaque(largeurCarte / 2, T - 4, `SALLE ${libellePeriode(periode)}`, periode.couleur);

  // --- Appliques et bannières sur le mur du haut ---
  [4, 11, L - 12, L - 5].forEach((tx) => ajouterApplique(tx * T + T / 2, 2 * T + 1));
  [7, L - 8].forEach((tx) => add([sprite(`banniere-${indexPeriode}`), pos(tx * T, T - 2), z(2)]));

  // --- Sculptures, panneaux et bancs près de la sortie ---
  [[3, 4], [L - 4, L - 5]].forEach(([tx, txPanneau], k) => {
    const nom = NOMS_SCULPTURES[(indexPeriode + k) % NOMS_SCULPTURES.length];
    ajouterSculpture(nom, tx * T, (H - 5) * T);
    ajouterObstacle([sprite("panneau"), pos(txPanneau * T, (H - 5) * T), z(4)], new Rect(vec2(5, 12), 6, 4));
  });
  [8, L - 10].forEach((tx) => ajouterObstacle([sprite("banc"), pos(tx * T, (H - 5) * T), z(4)],
    new Rect(vec2(0, 3), 32, 10)));

  // --- Plantes dans les coins ---
  [[1, 3], [L - 2, 3], [1, H - 3], [L - 2, H - 3]].forEach(([tx, ty]) => {
    ajouterObstacle([sprite("plante"), pos(tx * T, ty * T), z(4)], new Rect(vec2(3, 8), 10, 8));
  });

  // --- Porte de sortie ---
  ajouterObstacle([sprite("porte"), pos(porteX * T, (H - 2) * T), z(2), "sortie"]);
  add([rect(52, 12), pos(porteX * T + 24, (H - 2) * T + 4), anchor("top"), color("#2b1d12"), z(3)]);
  add([text("SORTIE", { size: 8 }), pos(porteX * T + 24, (H - 2) * T + 6), anchor("top"), color("#f6d66b"), z(3)]);

  // --- Les cadres d'exposition ---
  const cadres = [];
  const largeurUtile = (L - 2) * T;
  const placeLibre = H - 9 - rangees * SALLE.hauteurRangee;     // tuiles restantes
  const debutY = (4 + Math.floor(placeLibre / 2)) * T;           // on centre la grille

  oeuvres.forEach((oeuvre, i) => {
    const rangee = Math.floor(i / SALLE.cadresParRangee);
    const col = i % SALLE.cadresParRangee;
    // Nombre de cadres sur cette rangée (la dernière peut être incomplète)
    const nbSurRangee = Math.min(SALLE.cadresParRangee, oeuvres.length - rangee * SALLE.cadresParRangee);
    const cx = T + largeurUtile * (col + 0.5) / nbSurRangee;
    const cy = debutY + rangee * SALLE.hauteurRangee * T + 28;

    // Taille de la vignette (déjà calculée dans images.js)
    const lv = oeuvre.vignette.width, hv = oeuvre.vignette.height;

    // Halo de lumière derrière le cadre, ombre, cadre doré (infranchissable), image, cartel
    ajouterHalo(cx, cy, 3, 1.5);
    add([rect(lv + 10, 4), pos(cx, cy + hv / 2 + 6), anchor("top"), color(0, 0, 0), opacity(0.2), z(3)]);
    const cadre = ajouterObstacle([rect(lv + 10, hv + 10), pos(cx, cy), anchor("center"),
      color("#3a2614"), outline(2, rgb("#e0b04a")), z(4), "oeuvre", { index: i }]);
    add([sprite(nomSpriteOeuvre(indexPeriode, i, "vignette")), pos(cx, cy), anchor("center"), z(5)]);
    if (oeuvre.titre) {
      add([text(oeuvre.titre, { size: 8, width: largeurUtile / nbSurRangee - 8, align: "center" }),
        pos(cx, cy + hv / 2 + 14), anchor("top"), color("#2b1d12"), z(5)]);
    }
    cadres.push(cadre);
  });

  if (oeuvres.length === 0) {
    add([text("Aucune image pour le moment", { size: 8 }), pos(largeurCarte / 2, hauteurCarte / 2 - T),
      anchor("center"), color("#2b1d12")]);
  }

  // --- Gardien près de la sortie ---
  ajouterGardien(vec2((porteX - 2) * T, (H - 3) * T - 4));

  // --- Visiteurs : ils vont admirer les œuvres ---
  const pointsInteret = cadres.map((cadre) =>
    ({ point: vec2(cadre.pos.x, cadre.pos.y + cadre.height / 2 + 30), direction: "haut" }));
  const pointAuHasard = () => vec2(rand(2 * T, (L - 2) * T), rand(4 * T, (H - 3) * T));
  for (let i = 0; i < SALLE.visiteurs; i++) {
    ajouterVisiteur(vec2(rand(3 * T, (L - 4) * T), (H - 4) * T), pointAuHasard, pointsInteret);
  }
  ajouterPoussiere(largeurCarte, hauteurCarte, 30);

  // --- Le pingouin, devant la porte de sortie ---
  const pingouin = creerPingouin(vec2(porteX * T + 16, (H - 2) * T - 26));
  pingouin.direction = "haut";
  suivreAvecCamera(pingouin, largeurCarte, hauteurCarte + 14); // +14 : place pour le bandeau d'aide

  pingouin.onCollide("sortie", () => go("hall", { depuisPorte: indexPeriode }));

  // --- Regarder une œuvre de près ---
  const AIDE = "Flèches / ZQSD : se déplacer   Porte : sortir";
  const aide = afficherAide(AIDE);
  let oeuvreProche = null;

  // Distance entre les pieds du pingouin et le bord d'un cadre
  function distanceAuCadre(cadre) {
    const c = pingouin.centre();
    const dx = Math.max(Math.abs(c.x - cadre.pos.x) - cadre.width / 2, 0);
    const dy = Math.max(Math.abs(c.y - cadre.pos.y) - cadre.height / 2, 0);
    return Math.hypot(dx, dy);
  }

  onUpdate(() => {
    if (pingouin.bloque) return;
    oeuvreProche = null;
    let meilleure = REGLAGES.distanceRegard;
    cadres.forEach((cadre) => {
      const d = distanceAuCadre(cadre);
      if (d <= meilleure) { meilleure = d; oeuvreProche = cadre.index; }
    });
    aide.text = oeuvreProche !== null ? "Espace : regarder l'image" : AIDE;
  });

  function ouvrirLoupe(i) {
    const oeuvre = oeuvres[i];
    pingouin.bloque = true;
    const l = oeuvre.grand.width, h = oeuvre.grand.height;
    aide.text = "";
    const centre = vec2(width() / 2, height() / 2 - 14);
    add([rect(width(), height()), pos(0, 0), color(10, 8, 18), opacity(0.88), fixed(), z(100), "loupe"]);
    add([rect(l + 12, h + 12), pos(centre), anchor("center"), color("#3a2614"),
      outline(3, rgb("#e0b04a")), fixed(), z(101), "loupe"]);
    add([sprite(nomSpriteOeuvre(indexPeriode, i, "grand")), pos(centre), anchor("center"),
      fixed(), z(102), "loupe"]);
    add([text(oeuvre.titre || "", { size: 8, width: width() - 40, align: "center" }),
      pos(width() / 2, centre.y + h / 2 + 14), anchor("top"), color("#f6d66b"), fixed(), z(102), "loupe"]);
    add([text(`${libellePeriode(periode)}   -   Espace : fermer`, { size: 8 }),
      pos(width() / 2, height() - 16), anchor("center"), color(200, 200, 210), fixed(), z(102), "loupe"]);
  }

  function fermerLoupe() {
    destroyAll("loupe");
    pingouin.bloque = false;
  }

  onKeyPress(["space", "enter"], () => {
    if (pingouin.bloque) fermerLoupe();
    else if (oeuvreProche !== null) ouvrirLoupe(oeuvreProche);
  });
  onKeyPress("escape", () => { if (pingouin.bloque) fermerLoupe(); });
}
