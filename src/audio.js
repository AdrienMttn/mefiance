// =====================================================================
//  AUDIO DES SALLES
//  Chaque salle a sa piste (déclarée dans config.js, champ "audio").
//  - entrée dans une salle   -> la piste démarre depuis le début
//  - retour dans le hall     -> la piste s'arrête en fondu
//  - fichier manquant        -> pas de son, le jeu continue normalement
//  - autoplay bloqué         -> la piste démarre au premier clic / touche
// =====================================================================

import { REGLAGES } from "./config.js";

const pistes = new Map();  // fichier -> { element, disponible }
let courante = null;       // piste de la salle où l'on est
let enAttente = null;      // piste bloquée par le navigateur, à lancer au premier geste
let fondu = null;          // fondu de sortie en cours

function obtenirPiste(fichier) {
  if (!pistes.has(fichier)) {
    const element = new Audio(fichier);
    element.preload = "auto";
    const piste = { element, disponible: true };
    element.addEventListener("error", () => {
      piste.disponible = false;
      console.warn(`Audio introuvable : ${fichier} (la salle restera silencieuse).`);
    });
    pistes.set(fichier, piste);
  }
  return pistes.get(fichier);
}

function lancer(piste) {
  const lecture = piste.element.play();
  lecture?.catch((e) => {
    // NotAllowedError : le navigateur attend un geste du joueur
    if (e?.name === "NotAllowedError") enAttente = piste;
    // Toute autre erreur (fichier absent, format illisible) : silence
  });
}

function annulerFondu() {
  if (!fondu) return;
  clearInterval(fondu.minuteur);
  fondu.piste.element.pause();
  fondu = null;
}

// Lance la piste d'une période (appelé à l'entrée dans une salle)
export function jouerAudioSalle(periode) {
  annulerFondu();
  arreterNet();
  const reglage = periode.audio;
  if (!reglage?.fichier) return;
  const piste = obtenirPiste(reglage.fichier);
  if (!piste.disponible) return;
  const { element } = piste;
  element.loop = !!reglage.boucle;
  element.volume = reglage.volume ?? REGLAGES.volumeAudio;
  element.currentTime = 0;   // on repart toujours du début
  courante = piste;
  lancer(piste);
}

// Arrête la piste en fondu (appelé au retour dans le hall)
export function arreterAudioSalle(duree = REGLAGES.dureeFonduAudio) {
  enAttente = null;
  const piste = courante;
  courante = null;
  if (!piste || piste.element.paused) return;
  annulerFondu();
  const depart = piste.element.volume, t0 = performance.now();
  fondu = {
    piste,
    minuteur: setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / (duree * 1000));
      piste.element.volume = depart * (1 - k);
      if (k >= 1) annulerFondu();
    }, 30),
  };
}

function arreterNet() {
  enAttente = null;
  courante?.element.pause();
  courante = null;
}

// Déblocage de l'autoplay : au premier geste du joueur, on relance
// la piste qui avait été refusée par le navigateur.
function debloquer() {
  if (enAttente && enAttente === courante) lancer(enAttente);
  enAttente = null;
}
["pointerdown", "keydown", "touchstart"].forEach((type) => window.addEventListener(type, debloquer, true));

// ---------------------------------------------------------------------
//  SON DU GARDIEN : joué quand le joueur s'approche d'un gardien.
//  S'il est déjà en train de jouer, on ne le relance pas.
// ---------------------------------------------------------------------
export function jouerSonGardien() {
  const reglage = REGLAGES.sonGardien;
  if (!reglage?.fichier) return;
  const piste = obtenirPiste(reglage.fichier);
  if (!piste.disponible || !piste.element.paused) return;
  piste.element.volume = reglage.volume ?? REGLAGES.volumeAudio;
  piste.element.currentTime = 0;
  piste.element.play()?.catch(() => {}); // autoplay bloqué : tant pis, pas de son
}
