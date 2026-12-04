// =====================================================================
//  SCÈNE "hall" : le grand hall du musée avec ses 8 portes
// =====================================================================

import { REGLAGES, PERIODES, libellePeriode } from "../config.js";
import { arreterAudioSalle } from "../audio.js";
import { creerPingouin, suivreAvecCamera, afficherAide } from "../joueur.js";
import { trouverBloc, ajouterObstacle, ajouterPlaque } from "../decor.js";
import { NOMS_SCULPTURES, nouveauCanvas, creerParquet, creerMur } from "../pixelart.js";
import { ajouterVisiteur, ajouterVisiteurAssis, ajouterGardien, ajouterApplique,
  ajouterSculpture, ajouterCordon, ajouterPoussiere } from "../vie.js";
import { ajouterRouletteHall, lancerRoulette, secondesAvantLancer } from "../roulette.js";
import { habillerPingouin } from "../accessoires.js";
import { ouvrirCollection } from "../collection.js";

const DISTANCE_ROULETTE = 44; // distance (pixels) pour pouvoir lancer la roulette

const NOMBRE_VISITEURS = 6;   // visiteurs qui se promènent dans le hall

// Plan du hall, une lettre = une tuile de 16 x 16 pixels.
//   #  mur                 (espace) sol
//   1..8  porte vers la salle de la période n° 1 à 8 (voir config.js)
//         (une porte = un bloc de 3 x 2 tuiles portant le même chiffre)
//   P  position de départ du pingouin
//   v  plante     b  banc     S  roulette des récompenses (bloc 2 x 2)     r  tapis
//   l  mur avec applique (bougie)      n  mur avec bannière (2 tuiles de haut)
//   o  sculpture sur socle             g  gardien
//   B  porte de la salle bonus (mini-jeu "La course du temps")
// Vous pouvez modifier ce plan librement : déplacer les portes,
// agrandir le hall, ajouter des plantes... tout se recalcule.
export const PLAN_HALL = [
  "########################################",
  "#####111##nn##222#BBBB#333##nn##444#####",
  "##l##111#l##l#222#BBBB#333#l##l#444##l##",
  "#v        v      v    v      v        v#",
  "#                                      #",
  "#   o                              o   #",
  "#       b                     b        #",
  "#                                      #",
  "#                                      #",
  "#  rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr  #",
  "#  rrrrrrrrrrrrrrrrSSrrrrrrrrrrrrrrrr  #",
  "#  rrrrrrrrrrrrrrrrSSrrrrrrrrrrrrrrrr  #",
  "#  rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr  #",
  "#                     g                #",
  "#                  P                   #",
  "#       b                     b        #",
  "#   o                              o   #",
  "#                                      #",
  "#v        v        vv        v        v#",
  "#####555######666######777######888#####",
  "#####555######666######777######888#####",
  "########################################",
];

// Indice de la période dont la porte est la plus proche (pour la couleur des bannières)
function porteLaPlusProche(x, y) {
  let meilleure = 0, distance = Infinity;
  PERIODES.forEach((_, i) => {
    const bloc = trouverBloc(PLAN_HALL, String(i + 1));
    if (!bloc) return;
    const d = Math.hypot(bloc.x + bloc.largeur / 2 - x, bloc.y + bloc.hauteur / 2 - y);
    if (d < distance) { distance = d; meilleure = i; }
  });
  return meilleure;
}

const EST_MUR = (c) => "#ln".includes(c);

// ---------------------------------------------------------------------
//  OPTIMISATION : le sol et les murs du hall ne bougent jamais.
//  Au lieu de ~1000 petites tuiles dessinées à chaque image, on les
//  dessine UNE fois dans une grande image (appelé au démarrage, main.js).
// ---------------------------------------------------------------------
export function preparerFondHall() {
  const T = REGLAGES.tuile;
  const c = nouveauCanvas(PLAN_HALL[0].length * T, PLAN_HALL.length * T);
  const ctx = c.getContext("2d");
  const parquet = creerParquet(), mur = creerMur();
  PLAN_HALL.forEach((ligne, ty) => [...ligne].forEach((car, tx) => {
    ctx.drawImage(EST_MUR(car) ? mur : parquet, tx * T, ty * T);
  }));
  loadSprite("fond-hall", c);
}

// Regroupe les tuiles de mur en grands rectangles : quelques dizaines de
// zones de collision au lieu de plus de 200 (c'était la cause des lenteurs).
function rectanglesDeMurs(plan) {
  const restants = plan.map((ligne) => [...ligne].map(EST_MUR));
  const rects = [];
  restants.forEach((ligne, y) => ligne.forEach((estMur, x) => {
    if (!estMur) return;
    let l = 0;                                   // le plus large possible...
    while (restants[y][x + l]) l++;
    let h = 1;                                   // ...puis le plus haut possible
    while (restants[y + h] && restants[y + h].slice(x, x + l).every(Boolean)) h++;
    for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) restants[y + j][x + i] = false;
    rects.push({ x, y, l, h });
  }));
  return rects;
}

export function sceneHall(options = {}) {
  arreterAudioSalle(); // la piste de la salle quittée s'éteint en fondu
  const T = REGLAGES.tuile;
  const largeurCarte = PLAN_HALL[0].length * T;
  const hauteurCarte = PLAN_HALL.length * T;

  // --- Sol et murs : une seule image préparée au démarrage ---
  add([sprite("fond-hall"), pos(0, 0), z(-10)]);
  rectanglesDeMurs(PLAN_HALL).forEach(({ x, y, l, h }) => {
    add([pos(x * T, y * T), area({ shape: new Rect(vec2(0), l * T, h * T) }), body({ isStatic: true }), "mur"]);
  });

  // --- Tapis ---
  const tapis = trouverBloc(PLAN_HALL, "r");
  if (tapis) {
    add([rect(tapis.largeur * T - 4, tapis.hauteur * T - 4), pos(tapis.x * T + 2, tapis.y * T + 2),
      color("#8c2f3a"), outline(2, rgb("#e0b04a")), z(-9)]);
  }

  // --- Titre au sol ---
  add([text("MUSEE DU TEMPS", { size: 16 }), pos(largeurCarte / 2, 7 * T + 4), anchor("center"), color("#6b4425"), z(-8)]);
  add([text("2006 - 2046", { size: 8 }), pos(largeurCarte / 2, 8 * T + 2), anchor("center"), color("#6b4425"), z(-8)]);

  // --- Murs, plantes, bancs, décor, départ ---
  let depart = vec2(largeurCarte / 2, hauteurCarte / 2);
  const solLibre = [];       // tuiles où les visiteurs peuvent aller
  let numSculpture = 0;
  PLAN_HALL.forEach((ligne, ty) => [...ligne].forEach((c, tx) => {
    const p = vec2(tx * T, ty * T);
    if (c === "l") ajouterApplique(p.x + T / 2, p.y + 1);
    if (c === "n") add([sprite(`banniere-${porteLaPlusProche(tx + 0.5, ty)}`), pos(p), z(2)]);
    if (c === "v") ajouterObstacle([sprite("plante"), pos(p), z(4)], new Rect(vec2(3, 8), 10, 8));
    if (c === "b") {
      ajouterObstacle([sprite("banc"), pos(p), z(4)], new Rect(vec2(0, 3), 32, 10));
      if (rand() < 0.5) ajouterVisiteurAssis(p);
    }
    if (c === "o") ajouterSculpture(NOMS_SCULPTURES[numSculpture++ % NOMS_SCULPTURES.length], p.x, p.y);
    if (c === "g") ajouterGardien(p);
    if (c === "P") depart = p;
    if ((c === " " || c === "P") && ty > 3 && ty < PLAN_HALL.length - 4) solLibre.push(p.add(T / 2, T / 2));
  }));

  // --- Roulette des récompenses sur son socle (à la place de l'ancienne statue) ---
  const statue = trouverBloc(PLAN_HALL, "S");
  let roulette = null;
  if (statue) {
    const sx = statue.x * T, sy = statue.y * T;
    ajouterObstacle([rect(statue.largeur * T, statue.hauteur * T), pos(sx, sy), color("#6d6a7c"),
      outline(2, rgb("#3c3a48")), z(3)]);
    roulette = ajouterRouletteHall({ x: sx, y: sy, largeur: statue.largeur * T, hauteur: statue.hauteur * T });
    ajouterCordon(sx - 10, sy - 2, statue.largeur * T + 20, statue.hauteur * T + 12);
  }

  // --- Visiteurs qui se promènent ---
  const pointsInteret = [];
  if (statue) pointsInteret.push({ point: vec2(statue.x * T + T, (statue.y + statue.hauteur) * T + 22), direction: "haut" });
  PLAN_HALL.forEach((ligne, ty) => [...ligne].forEach((c, tx) => {
    if (c === "o") pointsInteret.push({ point: vec2(tx * T + T / 2, ty * T + 30), direction: "haut" });
  }));
  for (let i = 0; i < NOMBRE_VISITEURS; i++) {
    ajouterVisiteur(choose(solLibre).sub(8, 12), () => choose(solLibre), pointsInteret);
  }
  ajouterPoussiere(largeurCarte, hauteurCarte, 40);

  // --- Les 8 portes ---
  PERIODES.forEach((periode, i) => {
    const bloc = trouverBloc(PLAN_HALL, String(i + 1));
    if (!bloc) return; // porte absente du plan
    const px = bloc.x * T, py = bloc.y * T;
    const centreX = px + bloc.largeur * T / 2;
    const enHaut = bloc.y < PLAN_HALL.length / 2;

    ajouterObstacle([sprite("porte", { width: bloc.largeur * T, height: bloc.hauteur * T }),
      pos(px, py), z(2), "porte", { indexPeriode: i }]);

    // Liseré de couleur de la période sur le seuil
    const seuilY = enHaut ? py + bloc.hauteur * T - 2 : py;
    add([rect(bloc.largeur * T, 2), pos(px, seuilY), color(periode.couleur), z(3)]);

    // Plaque avec les dates : au-dessus des portes du haut, en dessous des portes du bas
    const plaqueY = enHaut ? py - T + 1 : py + bloc.hauteur * T + 1;
    ajouterPlaque(centreX, plaqueY, libellePeriode(periode), periode.couleur);
  });

  // --- Porte de la salle bonus (au fond du hall) ---
  const blocBonus = trouverBloc(PLAN_HALL, "B");
  if (blocBonus) {
    const bx = blocBonus.x * T, by = blocBonus.y * T, bl = blocBonus.largeur * T, bh = blocBonus.hauteur * T;
    ajouterObstacle([sprite("porte", { width: bl, height: bh }), pos(bx, by), z(2), "porte-bonus"]);
    add([rect(bl, 2), pos(bx, by + bh - 2), color("#f6d66b"), z(3)]);
    ajouterPlaque(bx + bl / 2, by + 2, "BONUS", "#f6d66b"); // panneau posé sur la porte
  }

  // --- Le pingouin ---
  // Au retour d'une salle, on réapparaît devant la porte d'où l'on vient.
  if (options.depuisPorte !== undefined) {
    const bloc = trouverBloc(PLAN_HALL, String(options.depuisPorte + 1));
    if (bloc) {
      const enHaut = bloc.y < PLAN_HALL.length / 2;
      const x = bloc.x * T + bloc.largeur * T / 2 - 8;
      depart = vec2(x, enHaut ? (bloc.y + bloc.hauteur) * T + 4 : bloc.y * T - 20);
    }
  }
  // Au retour de la salle bonus, on réapparaît devant sa porte
  if (options.depuisBonus && blocBonus) {
    depart = vec2(blocBonus.x * T + blocBonus.largeur * T / 2 - 8, (blocBonus.y + blocBonus.hauteur) * T + 4);
  }
  const pingouin = habillerPingouin(creerPingouin(depart));
  if (options.depuisBonus) pingouin.direction = "bas";
  if (options.depuisPorte !== undefined) {
    const enHaut = trouverBloc(PLAN_HALL, String(options.depuisPorte + 1))?.y < PLAN_HALL.length / 2;
    pingouin.direction = enHaut ? "bas" : "haut";
  }
  suivreAvecCamera(pingouin, largeurCarte, hauteurCarte + 14); // +14 : place pour le bandeau d'aide

  // Toucher une porte = entrer dans la salle
  pingouin.onCollide("porte-bonus", () => go("bonus"));
  pingouin.onCollide("porte", (porte) => {
    go("salle", { indexPeriode: porte.indexPeriode });
  });

  const AIDE = "ZQSD : bouger  Porte : entrer  I : accessoires";
  const aide = afficherAide(AIDE);

  // --- Roulette et collection d'accessoires ---
  // uiOuverte : une fenêtre (roulette ou collection) est affichée.
  // On la libère une fraction de seconde après la fermeture, pour que la
  // touche qui ferme une fenêtre n'en rouvre pas une aussitôt.
  let uiOuverte = false;
  const ouvrirUI = () => { uiOuverte = true; pingouin.bloque = true; aide.text = ""; };
  const fermerUI = () => wait(0.15, () => { uiOuverte = false; pingouin.bloque = false; });
  const presDeLaRoulette = () => roulette && pingouin.centre().dist(roulette.centre) < DISTANCE_ROULETTE;

  function voirCollection() {
    ouvrirUI();
    ouvrirCollection(() => { pingouin.rafraichirTenue(); fermerUI(); });
  }

  onUpdate(() => {
    if (uiOuverte) return;
    if (!presDeLaRoulette()) { aide.text = AIDE; return; }
    const attente = secondesAvantLancer();
    aide.text = attente > 0 ? `Roulette : encore ${attente} s` : "Espace : lancer la roulette";
  });

  onKeyPress(["space", "enter"], () => {
    if (uiOuverte || !presDeLaRoulette() || secondesAvantLancer() > 0) return;
    ouvrirUI();
    lancerRoulette((gagne, ouvrirLaCollection) => {
      if (ouvrirLaCollection) voirCollection();
      else fermerUI();
    });
  });
  onKeyPress("i", () => { if (!uiOuverte) voirCollection(); });
}
