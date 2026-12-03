// =====================================================================
//  SCÈNE "hall" : le grand hall du musée avec ses 8 portes
// =====================================================================

import { REGLAGES, PERIODES, libellePeriode } from "../config.js";
import { creerPingouin, suivreAvecCamera, afficherAide } from "../joueur.js";
import { trouverBloc, ajouterObstacle, ajouterPlaque } from "../decor.js";

// Plan du hall, une lettre = une tuile de 16 x 16 pixels.
//   #  mur                 (espace) sol
//   1..8  porte vers la salle de la période n° 1 à 8 (voir config.js)
//         (une porte = un bloc de 3 x 2 tuiles portant le même chiffre)
//   P  position de départ du pingouin
//   v  plante     b  banc     S  statue (bloc 2 x 2)     r  tapis
// Vous pouvez modifier ce plan librement : déplacer les portes,
// agrandir le hall, ajouter des plantes... tout se recalcule.
export const PLAN_HALL = [
  "########################################",
  "#####111######222######333######444#####",
  "#####111######222######333######444#####",
  "#v        v        vv        v        v#",
  "#                                      #",
  "#                                      #",
  "#       b                     b        #",
  "#                                      #",
  "#                                      #",
  "#  rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr  #",
  "#  rrrrrrrrrrrrrrrrSSrrrrrrrrrrrrrrrr  #",
  "#  rrrrrrrrrrrrrrrrSSrrrrrrrrrrrrrrrr  #",
  "#  rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr  #",
  "#                                      #",
  "#                  P                   #",
  "#       b                     b        #",
  "#                                      #",
  "#                                      #",
  "#v        v        vv        v        v#",
  "#####555######666######777######888#####",
  "#####555######666######777######888#####",
  "########################################",
];

export function sceneHall(options = {}) {
  const T = REGLAGES.tuile;
  const largeurCarte = PLAN_HALL[0].length * T;
  const hauteurCarte = PLAN_HALL.length * T;

  // --- Sol (une seule grande image répétée) ---
  add([sprite("parquet", { tiled: true, width: largeurCarte, height: hauteurCarte }), pos(0, 0), z(-10)]);

  // --- Tapis ---
  const tapis = trouverBloc(PLAN_HALL, "r");
  if (tapis) {
    add([rect(tapis.largeur * T - 4, tapis.hauteur * T - 4), pos(tapis.x * T + 2, tapis.y * T + 2),
      color("#8c2f3a"), outline(2, rgb("#e0b04a")), z(-9)]);
  }

  // --- Titre au sol ---
  add([text("MUSEE DU TEMPS", { size: 16 }), pos(largeurCarte / 2, 7 * T + 4), anchor("center"), color("#6b4425"), z(-8)]);
  add([text("2006 - 2046", { size: 8 }), pos(largeurCarte / 2, 8 * T + 2), anchor("center"), color("#6b4425"), z(-8)]);

  // --- Murs, plantes, bancs, départ ---
  let depart = vec2(largeurCarte / 2, hauteurCarte / 2);
  PLAN_HALL.forEach((ligne, ty) => [...ligne].forEach((c, tx) => {
    const p = vec2(tx * T, ty * T);
    if (c === "#") ajouterObstacle([sprite("mur"), pos(p), "mur"]);
    if (c === "v") ajouterObstacle([sprite("plante"), pos(p), z(4)], new Rect(vec2(3, 8), 10, 8));
    if (c === "b") ajouterObstacle([sprite("banc"), pos(p), z(4)], new Rect(vec2(0, 3), 32, 10));
    if (c === "P") depart = p;
  }));

  // --- Statue dorée du pingouin sur son socle ---
  const statue = trouverBloc(PLAN_HALL, "S");
  if (statue) {
    const sx = statue.x * T, sy = statue.y * T;
    ajouterObstacle([rect(statue.largeur * T, statue.hauteur * T), pos(sx, sy), color("#6d6a7c"),
      outline(2, rgb("#3c3a48")), z(3)]);
    add([sprite("statue", { frame: 0 }), pos(sx + statue.largeur * T / 2, sy + 4), anchor("top"), z(4)]);
  }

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
  const pingouin = creerPingouin(depart);
  if (options.depuisPorte !== undefined) {
    const enHaut = trouverBloc(PLAN_HALL, String(options.depuisPorte + 1))?.y < PLAN_HALL.length / 2;
    pingouin.direction = enHaut ? "bas" : "haut";
  }
  suivreAvecCamera(pingouin, largeurCarte, hauteurCarte + 14); // +14 : place pour le bandeau d'aide

  // Toucher une porte = entrer dans la salle
  pingouin.onCollide("porte", (porte) => {
    go("salle", { indexPeriode: porte.indexPeriode });
  });

  afficherAide("Flèches / ZQSD : se déplacer   Porte : entrer");
}
