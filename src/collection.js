// =====================================================================
//  ÉCRAN "MES ACCESSOIRES"
//  Grille salle par salle des accessoires (gagnés ou encore à trouver),
//  aperçu du pingouin habillé, et choix des accessoires portés.
//
//  Flèches / ZQSD : choisir    Espace / Entrée : porter ou enlever
//  I / Échap : fermer
// =====================================================================

import { PERIODES, libellePeriode } from "./config.js";
import {
  ACCESSOIRES, EMPLACEMENTS, accessoiresDeSalle, possede, estPorte, accessoirePorte,
  basculerPorte, nombrePossedes, NOMBRE_TOTAL,
} from "./accessoires.js";

const HAUT = 34, LIGNE = 27, X_CASES = 104, CASE = 22;

// quandFini() est appelé à la fermeture (pour rhabiller le pingouin du hall)
export function ouvrirCollection(quandFini) {
  const W = width(), H = height();
  const tout = [];         // objets fixes de l'écran
  let dynamiques = [];     // objets redessinés à chaque changement
  const ajout = (comps, liste = tout) => { const o = add([...comps, fixed()]); liste.push(o); return o; };
  const lignes = PERIODES.map((_, i) => accessoiresDeSalle(i));
  let ligne = 0, colonne = 0;
  const ouvertA = time(); // la touche I qui ouvre l'écran ne doit pas le refermer aussitôt

  // --- Fond et cadre ---
  ajout([rect(W, H), pos(0, 0), color(14, 10, 24), opacity(0.94), z(400)]);
  ajout([rect(W - 12, H - 24), pos(6, 6), color(0, 0, 0), opacity(0), outline(2, rgb("#e0b04a")), z(401)]);
  ajout([text("MES ACCESSOIRES", { size: 8 }), pos(16, 14), color("#f6d66b"), z(402)]);
  const compteur = ajout([text("", { size: 8 }), pos(X_CASES + 3 * (CASE + 4) - 4, 14), anchor("topright"), color(200, 200, 210), z(402)]);
  ajout([rect(1, H - 44), pos(206, 16), color("#e0b04a"), opacity(0.5), z(402)]);
  ajout([text("Flèches : choisir  Espace : porter  I : fermer", { size: 8 }), pos(W / 2, H - 9), anchor("center"),
    color(200, 200, 210), z(402)]);

  // --- Lignes des salles ---
  PERIODES.forEach((periode, i) => {
    const y = HAUT + i * LIGNE;
    ajout([rect(4, CASE), pos(14, y), color(periode.couleur), z(402)]);
    ajout([text(`${periode.debut}-${String(periode.fin).slice(2)}`, { size: 8 }), pos(22, y + 7), color(periode.couleur), z(402)]);
  });

  function dessiner() {
    dynamiques.forEach((o) => o.destroy());
    dynamiques = [];
    const d = (comps) => ajout(comps, dynamiques);
    compteur.text = `${nombrePossedes()}/${NOMBRE_TOTAL()}`;

    // Cases des accessoires
    lignes.forEach((ids, i) => ids.forEach((id, j) => {
      const x = X_CASES + j * (CASE + 4), y = HAUT + i * LIGNE;
      const choisi = i === ligne && j === colonne;
      d([rect(CASE, CASE), pos(x, y), color(possede(id) ? "#2b1d12" : "#1d1b2e"),
        outline(choisi ? 2 : 1, rgb(choisi ? "#ffffff" : estPorte(id) ? "#f6d66b" : "#5a4a6a")), z(403)]);
      if (possede(id)) d([sprite(`acc-icone-${id}`), pos(x + CASE / 2, y + CASE / 2), anchor("center"), z(404)]);
      else d([text("?", { size: 8 }), pos(x + CASE / 2, y + CASE / 2 + 1), anchor("center"), color("#5a4a6a"), z(404)]);
      if (estPorte(id)) d([rect(5, 5), pos(x + CASE - 4, y - 2), color("#f6d66b"), outline(1, rgb("#3a2614")), z(405)]);
    }));

    // Aperçu du pingouin habillé (calques du dessous vers le dessus)
    const apercu = vec2(334, 94);
    d([rect(96, 96), pos(apercu), anchor("center"), color("#2b2440"), outline(1, rgb("#5a4a6a")), z(403)]);
    d([sprite("pingouin", { frame: 0 }), pos(apercu), anchor("center"), scale(5), z(404)]);
    ["cou", "visage", "tete"].forEach((e, k) => {
      const porte = accessoirePorte(e);
      if (porte) d([sprite(`acc-${porte}`, { frame: 0 }), pos(apercu), anchor("center"), scale(5), z(405 + k)]);
    });

    // Fiche de l'accessoire choisi
    const id = lignes[ligne][colonne], acc = ACCESSOIRES[id], periode = PERIODES[ligne];
    const x = 334;
    d([text(possede(id) ? acc.nom : "? ? ?", { size: 8, width: 250, align: "center" }), pos(x, 152), anchor("top"), color("#ffffff"), z(404)]);
    d([text(`Salle ${libellePeriode(periode)}`, { size: 8 }), pos(x, 176), anchor("top"), color(periode.couleur), z(404)]);
    d([text(`Emplacement : ${EMPLACEMENTS[acc.emplacement]}`, { size: 8 }), pos(x, 192), anchor("top"), color(200, 200, 210), z(404)]);
    const etat = !possede(id) ? "À gagner à la roulette" : estPorte(id) ? "Porté  (Espace : enlever)" : "Espace : porter";
    d([text(etat, { size: 8 }), pos(x, 216), anchor("top"), color(possede(id) ? "#f6d66b" : "#8a7a9a"), z(404)]);
  }
  dessiner();

  // --- Commandes ---
  const deplacer = (dl, dc) => {
    ligne = (ligne + dl + lignes.length) % lignes.length;
    colonne = Math.min(Math.max(0, colonne + dc), lignes[ligne].length - 1);
    dessiner();
  };
  const touches = [
    onKeyPress(["up", "z", "w"], () => deplacer(-1, 0)),
    onKeyPress(["down", "s"], () => deplacer(1, 0)),
    onKeyPress(["left", "q", "a"], () => deplacer(0, -1)),
    onKeyPress(["right", "d"], () => deplacer(0, 1)),
    onKeyPress(["space", "enter"], () => { basculerPorte(lignes[ligne][colonne]); dessiner(); }),
    onKeyPress(["i", "escape"], () => { if (time() - ouvertA > 0.1) fermer(); }),
  ];
  function fermer() {
    [...tout, ...dynamiques].forEach((o) => o.destroy());
    touches.forEach((k) => k.cancel());
    quandFini?.();
  }
}
