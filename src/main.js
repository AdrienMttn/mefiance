// =====================================================================
//  DÉMARRAGE DU JEU (point d'entrée, chargé par index.html)
//  Ordre : police -> images d'exposition -> KAPLAY -> sprites -> hall
// =====================================================================

import kaplay from "kaplay";
import { REGLAGES, PERIODES } from "./config.js";
import { chargerSpritesPixelArt, chargerBannieres } from "./pixelart.js";
import { preparerImagesExpo, chargerSpritesOeuvres } from "./images.js";
import { sceneHall } from "./scenes/hall.js";
import { sceneSalle } from "./scenes/salle.js";

// Fichier placé dans public/ : servi tel quel à la racine du site
const FICHIER_POLICE = "polices/PressStart2P-Regular.ttf";

// Charge la police pixel pour les visuels temporaires dessinés en canvas
async function chargerPolicePourCanvas() {
  try {
    const police = new FontFace(REGLAGES.police, `url(${FICHIER_POLICE})`);
    document.fonts.add(await police.load());
  } catch (e) {
    console.warn("Police pixel non chargée, police par défaut utilisée.", e);
  }
}

async function demarrer() {
  await chargerPolicePourCanvas();
  await preparerImagesExpo();

  kaplay({
    width: REGLAGES.largeurEcran,
    height: REGLAGES.hauteurEcran,
    letterbox: true,           // garde les proportions en plein écran
    crisp: true,               // pixels nets, sans flou
    background: [24, 20, 34],
    font: REGLAGES.police,
    global: true,              // add(), pos(), sprite()... accessibles dans tous les fichiers
    debug: true,               // F1 : affiche les zones de collision
  });

  // size 8 + filtre "nearest" : texte pixel parfaitement net
  loadFont(REGLAGES.police, FICHIER_POLICE, { size: 8, filter: "nearest" });
  chargerSpritesPixelArt();
  chargerBannieres(PERIODES.map((p) => p.couleur));
  chargerSpritesOeuvres();

  scene("hall", sceneHall);
  scene("salle", sceneSalle);

  document.getElementById("chargement")?.remove();
  onLoad(() => go("hall"));
}

demarrer();
