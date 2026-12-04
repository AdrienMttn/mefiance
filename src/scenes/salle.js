// =====================================================================
//  SCÈNE "salle" : une salle d'exposition, en vue à la première
//  personne façon Doom classique (fausse 3D par raycasting).
//  Le hall, lui, reste en vue de dessus.
//
//  Commandes : Z / flèche haut  avancer      S / flèche bas  reculer
//              Q / flèche gauche  tourner    D / flèche droite tourner
//              A / E  pas de côté            Espace  regarder l'image
// =====================================================================

import { REGLAGES, PERIODES, libellePeriode } from "../config.js";
import { nouveauCanvas } from "../pixelart.js";
import { IMAGES_EXPO } from "../images.js";
import { jouerAudioSalle } from "../audio.js";
import { afficherAide } from "../joueur.js";
import { ajouterPlaque } from "../decor.js";
import { Moteur3D } from "../salle3d/moteur.js";
import { construireSalle, animerSalle, CARTE, TABLEAU, DEPART } from "../salle3d/salle.js";

const TOUCHES = {
  avancer: ["up", "z", "w"],
  reculer: ["down", "s"],
  gauche: ["left", "q"],
  droite: ["right", "d"],
  pasGauche: ["a"],
  pasDroite: ["e"],
};
const VITESSE = 2.6;   // cases par seconde
const ROTATION = 2.4;  // radians par seconde
const RAYON = 0.22;    // "épaisseur" du pingouin pour les collisions

// Un seul moteur pour tout le jeu (son canvas est réutilisé d'une salle à l'autre)
let moteur = null;
export function preparerVue3D() {
  moteur ??= new Moteur3D(REGLAGES.largeurEcran, REGLAGES.hauteurEcran);
  loadSprite("vue3d", moteur.canvas);
  loadSprite("nageoire", creerNageoire());
}

// Nageoire du pingouin, visible en bas de l'écran (comme l'arme dans Doom)
function creerNageoire() {
  const c = nouveauCanvas(24, 40);
  const g = c.getContext("2d");
  g.fillStyle = "#1d1b2e";
  g.beginPath(); g.ellipse(14, 26, 9, 22, -0.35, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#3d3b60";
  g.beginPath(); g.ellipse(11, 24, 3, 15, -0.35, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f4f4ee";
  g.fillRect(19, 18, 2, 22);
  return c;
}

const appuye = (liste) => liste.some((t) => isKeyDown(t));

export function sceneSalle({ indexPeriode }) {
  const periode = PERIODES[indexPeriode];
  const oeuvre = IMAGES_EXPO[indexPeriode]?.[0];
  const salle = construireSalle(periode.theme, periode.couleur, oeuvre.source);
  jouerAudioSalle(periode); // la piste de la période repart du début
  const cam = { ...DEPART, balancement: 0 };
  let t = 0, pas = 0;

  // La vue 3D est dessinée dans le canvas du moteur, puis copiée à chaque
  // image dans la texture KAPLAY du sprite "vue3d".
  setCamPos(width() / 2, height() / 2);
  const donnees = getSprite("vue3d").data;
  const tex = donnees.tex, zone = donnees.frames[0];
  const tx = Math.round(zone.x * tex.width), ty = Math.round(zone.y * tex.height);
  add([sprite("vue3d"), pos(0, 0), fixed(), z(0)]);

  // --- Habillage par-dessus la vue ---
  ajouterPlaque(width() / 2, 4, `SALLE ${libellePeriode(periode)}`, periode.couleur);
  const nageoireG = add([sprite("nageoire"), pos(60, height()), anchor("top"), scale(2), fixed(), z(20)]);
  const nageoireD = add([sprite("nageoire", { flipX: true }), pos(width() - 60, height()), anchor("top"), scale(2), fixed(), z(20)]);
  const AIDE = "Z/S avancer  Q/D tourner  A/E pas de cote";
  const aide = afficherAide(AIDE);

  // --- Collisions ---
  const libre = (x, y) => {
    for (const [dx, dy] of [[-RAYON, -RAYON], [RAYON, -RAYON], [-RAYON, RAYON], [RAYON, RAYON]]) {
      if (CARTE[Math.floor(y + dy)]?.[Math.floor(x + dx)] !== ".") return false;
    }
    return !salle.objets.some((o) => o.solide && Math.hypot(o.x - x, o.y - y) < RAYON + 0.25);
  };
  const versLaPorte = (x, y) => CARTE[Math.floor(y + RAYON)]?.[Math.floor(x)] === "P";

  // Le tableau est-il assez proche et devant nous ?
  function tableauVisible() {
    const dx = TABLEAU.x - cam.x, dy = TABLEAU.y - cam.y;
    if (Math.hypot(dx, dy) > REGLAGES.distanceRegard) return false;
    const ecart = Math.atan2(dy, dx) - cam.angle;
    return Math.abs(Math.atan2(Math.sin(ecart), Math.cos(ecart))) < 0.6;
  }

  onUpdate(() => {
    const ecoule = Math.min(dt(), 0.05); // temps écoulé depuis l'image précédente
    t += ecoule;

    if (!vueImage) {
      if (appuye(TOUCHES.gauche)) cam.angle -= ROTATION * ecoule;
      if (appuye(TOUCHES.droite)) cam.angle += ROTATION * ecoule;
      let avance = 0, cote = 0;
      if (appuye(TOUCHES.avancer)) avance += 1;
      if (appuye(TOUCHES.reculer)) avance -= 1;
      if (appuye(TOUCHES.pasGauche)) cote -= 1;
      if (appuye(TOUCHES.pasDroite)) cote += 1;
      if (avance || cote) {
        const n = Math.hypot(avance, cote);
        const dx = Math.cos(cam.angle), dy = Math.sin(cam.angle);
        const mx = (dx * avance - dy * cote) / n * VITESSE * ecoule;
        const my = (dy * avance + dx * cote) / n * VITESSE * ecoule;
        if (versLaPorte(cam.x, cam.y + my)) { go("hall", { depuisPorte: indexPeriode }); return; }
        if (libre(cam.x + mx, cam.y)) cam.x += mx;
        if (libre(cam.x, cam.y + my)) cam.y += my;
        pas += ecoule * 9;
      }
    }

    // Balancement de la marche, comme dans les vieux jeux de tir
    cam.balancement = Math.sin(pas) * 2;
    nageoireG.pos.y = height() - 80 + Math.abs(Math.cos(pas)) * 6;
    nageoireD.pos.y = height() - 80 + Math.abs(Math.sin(pas)) * 6;

    animerSalle(salle, t, ecoule, cam);
    moteur.rendre(salle, cam, t);
    tex.update(moteur.canvas, tx, ty);

    if (!vueImage) aide.text = tableauVisible() ? "Espace : regarder l'image en grand" : AIDE;
  });

  // --- Voir l'image en grand ---
  // Elle s'affiche par-dessus le jeu, à la résolution de l'écran, pour
  // que tous les textes de l'image restent parfaitement lisibles.
  let vueImage = null;
  function ouvrirImage() {
    vueImage = document.createElement("div");
    vueImage.style.cssText = "position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;align-items:center;"
      + "justify-content:center;gap:14px;background:rgba(8,6,16,0.94);cursor:pointer;";
    const img = document.createElement("img");
    img.src = oeuvre.url;
    img.alt = `Salle ${libellePeriode(periode)}`;
    img.style.cssText = `max-width:94vw;max-height:84vh;object-fit:contain;border:6px solid #e0b04a;`
      + `outline:3px solid #3a2614;box-shadow:0 0 40px ${periode.couleur};`;
    const legende = document.createElement("div");
    legende.textContent = `${oeuvre.titre ? oeuvre.titre + "  -  " : ""}Espace, Echap ou clic : fermer`;
    legende.style.cssText = `font-family:"${REGLAGES.police}",monospace;font-size:12px;color:#f6d66b;`;
    vueImage.append(img, legende);
    vueImage.addEventListener("click", fermerImage);
    document.body.append(vueImage);
    aide.text = "";
  }
  function fermerImage() {
    vueImage?.remove();
    vueImage = null;
    document.querySelector("canvas")?.focus();
  }

  onKeyPress(["space", "enter"], () => {
    if (vueImage) fermerImage();
    else if (tableauVisible()) ouvrirImage();
  });
  onKeyPress("escape", fermerImage);
  onSceneLeave(fermerImage);
}
