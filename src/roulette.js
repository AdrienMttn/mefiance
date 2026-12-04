// =====================================================================
//  ROULETTE DES RÉCOMPENSES (au centre du hall)
//  Une roue à 8 secteurs, un par salle (couleur de la période).
//  Elle s'arrête sur une salle, puis on peut gagner un des accessoires
//  de cette salle qu'on n'a pas encore (voir accessoires.js).
//
//  Réglages dans config.js : REGLAGES.chanceGain, REGLAGES.rechargeRoulette
// =====================================================================

import { REGLAGES, PERIODES, libellePeriode } from "./config.js";
import { nouveauCanvas } from "./pixelart.js";
import { ACCESSOIRES, accessoiresDeSalle, possede, ajouterACollection } from "./accessoires.js";

const PAS = 360 / 8;      // angle d'un secteur (degrés)
const DUREE_LANCER = 3.6; // secondes
let dernierLancer = -Infinity; // garde le temps de recharge d'une scène à l'autre

// ---------------------------------------------------------------------
//  Dessin de la roue (petite pour le hall, grande pour le lancer)
// ---------------------------------------------------------------------
function creerRoue(rayon, avecTexte) {
  const taille = rayon * 2 + 4, c = nouveauCanvas(taille, taille);
  const g = c.getContext("2d");
  const centre = taille / 2;
  const rad = (d) => (d * Math.PI) / 180;
  g.fillStyle = "#3a2614"; g.beginPath(); g.arc(centre, centre, rayon + 2, 0, Math.PI * 2); g.fill();
  PERIODES.forEach((periode, i) => {
    // Secteur i centré en haut quand la roue est tournée de -i * PAS
    const a0 = rad(-90 + (i - 0.5) * PAS), a1 = rad(-90 + (i + 0.5) * PAS);
    g.fillStyle = periode.couleur;
    g.beginPath(); g.moveTo(centre, centre); g.arc(centre, centre, rayon, a0, a1); g.closePath(); g.fill();
    g.strokeStyle = "#f6d66b"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(centre, centre); g.lineTo(centre + Math.cos(a0) * rayon, centre + Math.sin(a0) * rayon); g.stroke();
    if (avecTexte) {
      g.save();
      g.translate(centre, centre); g.rotate(rad(i * PAS));
      g.fillStyle = "#1d1b2e"; g.font = `8px "${REGLAGES.police}", monospace`;
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(String(periode.debut), 0, -rayon * 0.68);
      g.fillText(String(periode.fin).slice(2), 0, -rayon * 0.68 + 10);
      g.restore();
    }
  });
  g.strokeStyle = "#e0b04a"; g.lineWidth = 2; g.beginPath(); g.arc(centre, centre, rayon, 0, Math.PI * 2); g.stroke();
  // Moyeu doré
  g.fillStyle = "#e0b04a"; g.beginPath(); g.arc(centre, centre, Math.max(3, rayon * 0.14), 0, Math.PI * 2); g.fill();
  g.fillStyle = "#fff1b0"; g.fillRect(centre - 1, centre - 2, 2, 2);
  // Pixels nets : on supprime les bords semi-transparents
  const img = g.getImageData(0, 0, taille, taille);
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] > 110 ? 255 : 0;
  g.putImageData(img, 0, 0);
  return c;
}

// Flèche qui indique le secteur gagnant
function creerFleche() {
  const c = nouveauCanvas(11, 10);
  const g = c.getContext("2d");
  const lignes = ["kkkkkkkkkkk", "kyyyyyyyyyk", ".kyyyyyyyk.", ".kyyyyyyyk.", "..kyyyyyk..", "..kyyyyyk..", "...kyyyk...", "...kyyyk...", "....kyk....", ".....k....."];
  lignes.forEach((l, y) => [...l].forEach((ch, x) => {
    if (ch === ".") return;
    g.fillStyle = ch === "k" ? "#3a2614" : "#f6d66b";
    g.fillRect(x, y, 1, 1);
  }));
  return c;
}

export function chargerSpritesRoulette() {
  loadSprite("roulette-petite", creerRoue(13, false));
  loadSprite("roulette-grande", creerRoue(70, true));
  loadSprite("roulette-fleche", creerFleche());
}

// ---------------------------------------------------------------------
//  La roulette posée dans le hall (remplace la statue)
//  zone = { x, y, largeur, hauteur } en pixels (bloc "S" du plan)
// ---------------------------------------------------------------------
export function ajouterRouletteHall(zone) {
  const cx = zone.x + zone.largeur / 2, cy = zone.y + zone.hauteur / 2;
  const roue = add([sprite("roulette-petite"), pos(cx, cy - 2), anchor("center"), rotate(0), z(4)]);
  add([sprite("roulette-fleche"), pos(cx, cy - 18), anchor("top"), scale(0.8), z(5)]);
  roue.onUpdate(() => { roue.angle += dt() * 20; }); // tourne doucement pour attirer l'œil
  return { centre: vec2(cx, cy) };
}

export function secondesAvantLancer() {
  return Math.max(0, Math.ceil(REGLAGES.rechargeRoulette - (performance.now() - dernierLancer) / 1000));
}

// ---------------------------------------------------------------------
//  Le lancer : grande roue par-dessus le jeu, puis le résultat.
//  quandFini(gagne, voirCollection) est appelé à la fermeture :
//  gagne = accessoire gagné (ou null), voirCollection = true si le joueur
//  a appuyé sur I pour aller voir ses accessoires.
// ---------------------------------------------------------------------
export function lancerRoulette(quandFini) {
  dernierLancer = performance.now();
  const W = width(), H = height();
  const elements = [];
  const ajout = (comps) => { const o = add([...comps, fixed(), "roulette-ui"]); elements.push(o); return o; };

  ajout([rect(W, H), pos(0, 0), color(10, 8, 18), opacity(0.85), z(300)]);
  ajout([text("ROULETTE DES SALLES", { size: 8 }), pos(W / 2, 10), anchor("top"), color("#f6d66b"), z(301)]);
  const centreRoue = vec2(W / 2 - 90, H / 2 + 8);
  const roue = ajout([sprite("roulette-grande"), pos(centreRoue), anchor("center"), rotate(0), scale(1), z(301)]);
  ajout([sprite("roulette-fleche"), pos(centreRoue.x, centreRoue.y - 80), anchor("top"), scale(2), z(302)]);

  // Tirage décidé dès le départ, l'animation vient s'y arrêter
  const salle = randi(0, PERIODES.length);
  const restants = accessoiresDeSalle(salle).filter((id) => !possede(id));
  const gagne = restants.length > 0 && rand() < REGLAGES.chanceGain ? choose(restants) : null;

  const depart = roue.angle;
  const decalage = rand(-PAS * 0.35, PAS * 0.35); // ne s'arrête pas toujours pile au milieu
  const arrivee = depart - (depart % 360) + 360 * 5 - salle * PAS + decalage;
  let t = 0, fini = false, secteurPrecedent = -1;
  const aide = ajout([text("", { size: 8 }), pos(W / 2, H - 14), anchor("center"), color(200, 200, 210), z(301)]);
  const enCours = ajout([text("...", { size: 8 }), pos(W / 2 + 80, H / 2), anchor("center"), color("#ffffff"), z(301)]);

  roue.onUpdate(() => {
    if (fini) return;
    t += dt();
    const u = Math.min(1, t / DUREE_LANCER);
    roue.angle = depart + (arrivee - depart) * (1 - Math.pow(1 - u, 3)); // ralentit à la fin
    const secteur = ((Math.round(-roue.angle / PAS) % 8) + 8) % 8;     // secteur sous la flèche
    if (secteur !== secteurPrecedent) {
      secteurPrecedent = secteur;
      enCours.text = libellePeriode(PERIODES[secteur]);
      enCours.color = rgb(PERIODES[secteur].couleur);
      roue.scale = vec2(1.02); // petit "clic" visuel à chaque secteur
    } else roue.scale = vec2(1);
    if (u >= 1) { fini = true; enCours.destroy(); afficherResultat(); }
  });

  function afficherResultat() {
    const x = W / 2 + 80, periode = PERIODES[salle];
    ajout([text(`SALLE ${libellePeriode(periode)}`, { size: 8 }), pos(x, 52), anchor("center"), color(periode.couleur), z(302)]);
    if (gagne) {
      ajout([rect(68, 68), pos(x, 112), anchor("center"), color("#2b1d12"), outline(2, rgb("#e0b04a")), z(302)]);
      const icone = ajout([sprite(`acc-icone-${gagne}`), pos(x, 112), anchor("center"), scale(4), z(303)]);
      icone.onUpdate(() => { icone.scale = vec2(4 + Math.sin(time() * 6) * 0.15); });
      ajout([text("BRAVO !", { size: 16 }), pos(x, 168), anchor("center"), color("#f6d66b"), z(302)]);
      ajout([text(ACCESSOIRES[gagne].nom, { size: 8, width: 190, align: "center" }), pos(x, 192), anchor("top"), color("#ffffff"), z(302)]);
      ajouterACollection(gagne);
      aide.text = "Espace : continuer   I : mes accessoires";
    } else {
      const message = restants.length
        ? "Pas de chance...\n\nRetente ta chance\ndans quelques secondes !"
        : "Tu as déjà tous les\naccessoires de\ncette salle !";
      ajout([text(message, { size: 8, align: "center" }), pos(x, 125), anchor("center"), color("#ffffff"), z(302)]);
      aide.text = "Espace : continuer";
    }
    const fermer = (voirCollection = false) => {
      elements.forEach((o) => o.destroy());
      touches.forEach((k) => k.cancel());
      quandFini?.(gagne, voirCollection);
    };
    const touches = [onKeyPress(["space", "enter", "escape"], () => fermer()), onMousePress(() => fermer()),
      onKeyPress("i", () => fermer(true))];
  }
}
