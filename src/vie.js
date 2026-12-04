// =====================================================================
//  VIE DU MUSÉE : visiteurs, gardiens, lumières, poussière...
//  Petites fonctions utilisées par le hall et les salles pour rendre
//  le musée plus animé. Les graphismes sont dans pixelart.js.
// =====================================================================

import { SPRITES_VISITEURS } from "./pixelart.js";
import { ajouterObstacle } from "./decor.js";
import { jouerSonGardien } from "./audio.js";

const VITESSE_VISITEUR = 32;   // pixels par seconde (le joueur va à 90)

// Bulle de pensée au-dessus d'un personnage.
// symbole : 0 = "!", 1 = "?", 2 = cœur, 3 = "..."
export function afficherBulle(perso, symbole = randi(0, 4)) {
  const bulle = add([sprite("bulles", { frame: symbole }), pos(perso.pos.add(9, -11)),
    opacity(1), lifespan(1.8, { fade: 0.4 }), z(20)]);
  bulle.onUpdate(() => { bulle.pos = perso.pos.add(9, -11); });
  return bulle;
}

// Oriente un pingouin vers un vecteur (dx, dy)
function orienter(perso, dx, dy) {
  if (Math.abs(dx) > Math.abs(dy)) {
    perso.direction = "cote";
    perso.flipX = dx < 0;
  } else {
    perso.direction = dy < 0 ? "haut" : "bas";
  }
}

// Visiteur qui se promène tout seul.
//   position       : coin haut-gauche de départ
//   pointAuHasard  : fonction qui renvoie un point libre où aller (vec2, pieds)
//   pointsInteret  : liste de { point: vec2, direction } (œuvres, statues...)
//                    devant lesquels le visiteur s'arrête pour regarder.
export function ajouterVisiteur(position, pointAuHasard, pointsInteret = []) {
  const v = add([
    sprite(choose(SPRITES_VISITEURS), { anim: "bas-repos" }),
    pos(position),
    area({ shape: new Rect(vec2(3, 9), 10, 7) }),
    body({ mass: 0.5 }),
    z(9),
    "visiteur",
    { direction: "bas", cible: null, pause: rand(0.5, 3), regard: "bas" },
  ]);
  const pieds = () => v.pos.add(8, 12);

  function nouvelleCible() {
    if (pointsInteret.length && rand() < 0.6) {
      const p = choose(pointsInteret);
      v.cible = p.point.add(rand(-10, 10), rand(-3, 3));
      v.regard = p.direction;
    } else {
      v.cible = pointAuHasard();
      v.regard = choose(["bas", "haut", "cote"]);
    }
  }

  // Si le visiteur n'avance plus (bloqué par un mur), il change d'idée
  let dernierePos = v.pos.clone();
  loop(0.7, () => {
    if (v.cible && v.pos.dist(dernierePos) < 1.5) nouvelleCible();
    dernierePos = v.pos.clone();
  });

  v.onUpdate(() => {
    let marche = false;
    if (v.pause > 0) {
      v.pause -= dt();
      if (v.pause <= 0) nouvelleCible();
    } else if (v.cible) {
      const d = v.cible.sub(pieds());
      if (d.len() < 3) {
        v.cible = null;
        v.pause = rand(2, 5);
        v.direction = v.regard;
        if (rand() < 0.45) wait(rand(0.3, 1.2), () => v.exists() && afficherBulle(v));
      } else {
        v.move(d.unit().scale(VITESSE_VISITEUR));
        orienter(v, d.x, d.y);
        marche = true;
      }
    }
    const anim = `${v.direction}-${marche ? "marche" : "repos"}`;
    if (v.getCurAnim()?.name !== anim) v.play(anim);
  });

  return v;
}

// Visiteur assis sur un banc (posé par-dessus le sprite "banc")
export function ajouterVisiteurAssis(positionBanc) {
  const v = add([sprite(choose(SPRITES_VISITEURS), { frame: 0 }), pos(positionBanc.add(choose([4, 12]), -7)), z(5)]);
  loop(rand(4, 8), () => { if (v.exists() && rand() < 0.5) afficherBulle(v, choose([1, 2, 3])); });
  return v;
}

// Gardien immobile qui regarde autour de lui de temps en temps
export function ajouterGardien(position) {
  const g = ajouterObstacle([sprite("gardien", { anim: "bas-repos" }), pos(position), z(9), "gardien"],
    new Rect(vec2(3, 9), 10, 7));
  loop(2.5, () => {
    if (rand() < 0.5) return;
    const choix = choose(["bas", "gauche", "droite", "bas"]);
    g.play(choix === "bas" ? "bas-repos" : "cote-repos");
    g.flipX = choix === "gauche";
  });
  // Dit bonjour (bulle + son) si le joueur passe tout près
  // (le joueur est cherché une seule fois, pas à chaque image)
  let salue = false, joueur = null;
  g.onUpdate(() => {
    if (!joueur?.exists()) joueur = get("joueur")[0];
    if (!joueur) return;
    const proche = joueur.pos.dist(g.pos) < 26;
    if (proche && !salue) {
      afficherBulle(g, 0);
      jouerSonGardien();
    }
    salue = proche;
  });
  return g;
}

// Applique murale animée + halo de lumière qui vacille.
// (x, y) = centre-haut de l'applique
export function ajouterApplique(x, y) {
  add([sprite("applique", { anim: "brule", frame: randi(0, 3) }), pos(x, y), anchor("top"), z(2)]);
  ajouterHalo(x, y + 4, 1);
}

// Halo de lumière chaude, opacité qui respire doucement
export function ajouterHalo(x, y, zIndex = 1, echelle = 1) {
  const phase = rand(0, 6);
  const halo = add([sprite("halo"), pos(x, y), anchor("center"), scale(echelle), opacity(1), z(zIndex)]);
  halo.onUpdate(() => { halo.opacity = 0.8 + 0.2 * Math.sin(time() * 3 + phase) * Math.sin(time() * 7.3 + phase); });
  return halo;
}

// Sculpture sur socle : (x, y) = coin haut-gauche de la tuile (infranchissable)
export function ajouterSculpture(nom, x, y) {
  return ajouterObstacle([sprite(nom), pos(x, y - 14), z(4)], new Rect(vec2(1, 18), 14, 11));
}

// Cordon de sécurité (4 poteaux + cordes rouges) autour d'une zone
export function ajouterCordon(x, y, largeur, hauteur) {
  const coins = [[x, y], [x + largeur, y], [x, y + hauteur], [x + largeur, y + hauteur]];
  coins.forEach(([cx, cy], i) => add([sprite("poteau"), pos(cx, cy), anchor("bot"), z(i < 2 ? 3 : 8)]));
  const corde = (px, py, l, h, zz) => {
    add([rect(l, h), pos(px, py), color("#a83232"), z(zz)]);
    add([rect(l, 1), pos(px, py + h), color("#5e1a1a"), z(zz)]);
  };
  corde(x + 3, y - 11, largeur - 6, 2, 3);                 // corde du fond
  corde(x + 3, y + hauteur - 11, largeur - 6, 2, 8);       // corde de devant
  corde(x, y - 9, 2, hauteur - 4, 3);                      // côtés
  corde(x + largeur - 1, y - 9, 2, hauteur - 4, 3);
  // Zone infranchissable
  ajouterObstacle([pos(x - 3, y - 6), rect(largeur + 6, hauteur + 4), opacity(0)]);
}

// Grains de poussière qui flottent dans la lumière.
// Un seul objet dessine tous les grains (bien plus léger qu'un objet par grain).
export function ajouterPoussiere(largeur, hauteur, nombre = 25) {
  const grains = Array.from({ length: nombre }, () => ({
    x: rand(0, largeur), y: rand(0, hauteur),
    vx: rand(-4, 4), vy: rand(-6, -2), phase: rand(0, 6),
  }));
  const couleur = rgb("#fff1c9");
  const nuage = add([pos(0, 0), z(30)]);
  nuage.onUpdate(() => {
    const d = dt(), t = time();
    for (const g of grains) {
      g.x += g.vx * d + Math.sin(t + g.phase) * 0.05;
      g.y += g.vy * d;
      if (g.y < 0) { g.y = hauteur; g.x = rand(0, largeur); }
      if (g.x < 0) g.x = largeur; else if (g.x > largeur) g.x = 0;
    }
  });
  nuage.onDraw(() => {
    const t = time();
    for (const g of grains) {
      drawRect({ pos: vec2(g.x, g.y), width: 1, height: 1, color: couleur,
        opacity: 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + g.phase)) });
    }
  });
  return nuage;
}
