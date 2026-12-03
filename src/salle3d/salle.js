// =====================================================================
//  CONSTRUCTION D'UNE SALLE 3D à partir de son thème
//  et animation de ses objets et particules.
// =====================================================================

import { VUE, rgbDe } from "./moteur.js";
import { textureMur, textureSol, textureTableau, texturePorte, EFFETS } from "./textures.js";
import { imagesObjet } from "./objets.js";
import { THEMES } from "./themes.js";

// Plan de la salle : # mur   T tableau (3 cases)   P porte de sortie
export const CARTE = [
  "####TTT####",
  "#.........#",
  "#.........#",
  "#.........#",
  "#.........#",
  "#.........#",
  "#.........#",
  "#.........#",
  "#.........#",
  "#####P#####",
];
export const TABLEAU = { x: 5.5, y: 1, debutX: 4, cases: 3 };
export const DEPART = { x: 5.5, y: 8.3, angle: -Math.PI / 2 }; // face au tableau

const HAUTEUR_SOCLE = 0.45;

// Petit générateur pseudo-aléatoire (même placement à chaque visite)
function hasard(graine) {
  let s = graine;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

export function construireSalle(nomTheme, couleurPeriode, sourceImage) {
  const theme = THEMES[nomTheme];
  if (!theme) throw new Error(`Thème inconnu : "${nomTheme}" (voir salle3d/themes.js)`);

  const salle = {
    carte: CARTE,
    brouillard: rgbDe(theme.brouillard),
    portee: theme.portee,
    murs: {
      "#": { tex: textureMur(theme.mur, couleurPeriode) },
      T: { tex: textureTableau(theme.mur, couleurPeriode, sourceImage, TABLEAU.cases, VUE.hauteurMur),
           cases: TABLEAU.cases, debutX: TABLEAU.debutX, eclaire: true },
      P: { tex: texturePorte(couleurPeriode) },
    },
    sol: { tex: textureSol(theme.sol), effet: EFFETS[theme.effetSol] },
    plafond: { tex: textureSol(theme.plafond || "dalles"), effet: EFFETS[theme.effetPlafond] },
    ciel: null,
    objets: [],
    particules: [],
  };

  if (theme.ciel) {
    salle.ciel = { ...theme.ciel, degrade: theme.ciel.degrade.map(rgbDe) };
    if (theme.ciel.astre) salle.ciel.astre = { ...theme.ciel.astre, images: imagesObjet(theme.ciel.astre.objet) };
  }

  // --- Objets du décor ---
  theme.objets.forEach((d, i) => {
    const o = {
      ...d,
      images: imagesObjet(d.objet),
      z: (d.z || 0) + (d.socle ? HAUTEUR_SOCLE : 0),
      phase: i * 1.7,
    };
    o.z0 = o.z;
    if (d.mouvement?.type === "orbite") { o.x = d.mouvement.centre[0]; o.y = d.mouvement.centre[1]; }
    if (d.mouvement?.type === "rebond") o.x = d.mouvement.de;
    salle.objets.push(o);
    if (d.socle) {
      salle.objets.push({ images: imagesObjet("socle"), x: d.x, y: d.y, z: 0, taille: HAUTEUR_SOCLE, solide: true });
      o.solide = false; // c'est le socle qui bloque le passage
    }
  });

  // --- Particules ---
  const r = hasard(7);
  (theme.particules || []).forEach((p) => {
    const [x1, y1, x2, y2] = p.zone || [1.3, 1.3, 9.7, 8.7];
    const imgs = imagesObjet(p.objet);
    for (let i = 0; i < p.nombre; i++) {
      const o = {
        images: imgs, image: i % imgs.length, taille: p.taille, additif: p.additif, lumineux: p.additif,
        x: x1 + r() * (x2 - x1), y: y1 + r() * (y2 - y1), z: r() * VUE.hauteurMur,
        particule: p, zone: [x1, y1, x2, y2], graine: r(), phase: r() * Math.PI * 2,
      };
      salle.objets.push(o);
      salle.particules.push(o);
    }
  });

  return salle;
}

// Fait bouger objets et particules (appelé à chaque image)
// cam sert à tourner les objets qui se déplacent dans le bon sens.
export function animerSalle(salle, t, dt, cam) {
  const droiteX = -Math.sin(cam.angle), droiteY = Math.cos(cam.angle); // direction "à droite" à l'écran

  for (const o of salle.objets) {
    if (o.particule) continue;
    if (o.fps) o.image = Math.floor(t * o.fps + o.phase) % o.images.length;
    const m = o.mouvement;
    if (!m) continue;
    const v = m.vitesse ?? 1;
    if (m.type === "flotte") o.z = o.z0 + Math.sin(t * 2 * v + o.phase) * m.amplitude;
    if (m.type === "pulse") o.echelle = 1 + Math.sin(t * 2 * v + o.phase) * m.amplitude;
    if (m.type === "orbite") {
      const a = t * v + o.phase;
      o.x = m.centre[0] + Math.cos(a) * m.rayon;
      o.y = m.centre[1] + Math.sin(a) * m.rayon;
      const vx = -Math.sin(a) * v, vy = Math.cos(a) * v; // sens du déplacement
      o.miroir = vx * droiteX + vy * droiteY < 0;      // les dessins regardent vers la droite
    }
    if (m.type === "rebond") {
      o.z = o.z0 + Math.abs(Math.sin(t * v * 2)) * m.hauteur;
      o.x = (m.de + m.a) / 2 + Math.sin(t * v * 0.5) * (m.a - m.de) / 2;
    }
  }

  for (const o of salle.particules) {
    const p = o.particule, [x1, y1, x2, y2] = o.zone, v = p.vitesse ?? 1;
    switch (p.mouvement) {
      case "tombe":
        o.z -= v * dt;
        o.x += Math.sin(t * 1.5 + o.phase) * 0.2 * dt;
        if (o.z < 0) { o.z = VUE.hauteurMur; o.x = x1 + Math.random() * (x2 - x1); o.y = y1 + Math.random() * (y2 - y1); }
        if (p.objet === "poissonAvril") o.image = Math.floor(t * 6 + o.phase) % o.images.length;
        break;
      case "monte":
        o.z += v * dt * (0.6 + o.graine);
        o.x += Math.sin(t * 2 + o.phase) * 0.15 * dt;
        if (o.z > VUE.hauteurMur) { o.z = 0; o.x = x1 + Math.random() * (x2 - x1); o.y = y1 + Math.random() * (y2 - y1); }
        break;
      case "anneau": {
        const a = t * v + o.phase;
        o.x = p.centre[0] + Math.cos(a) * p.rayon;
        o.y = p.centre[1] + Math.sin(a) * p.rayon;
        o.z = p.z + Math.sin(a * 3) * 0.05;
        o.image = Math.floor(t * 8 + o.phase) % o.images.length;
        break;
      }
      case "jaillit": {
        // Chaque étincelle part du centre, s'éloigne puis renaît
        const vie = (t * v * 0.5 + o.graine) % 1;
        const r = vie * 1.6;
        o.x = p.centre[0] + Math.cos(o.phase) * r;
        o.y = p.centre[1] + Math.sin(o.phase) * r * 0.6;
        o.z = p.z + Math.sin(o.phase * 3) * r * 0.5;
        o.cache = vie > 0.85;
        o.image = Math.floor(t * 10 + o.phase) % o.images.length;
        break;
      }
      case "derive":
        o.z = p.z + Math.sin(t * 0.7 + o.phase) * 0.35;
        o.image = Math.floor(t * 3 + o.phase) % o.images.length;
        break;
    }
  }
}
