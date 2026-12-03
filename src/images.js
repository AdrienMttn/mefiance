// =====================================================================
//  IMAGES DES SALLES D'EXPOSITION
//  Charge les images listées dans config.js. Si une image manque
//  (ou ne peut pas être lue), un visuel temporaire est créé à la place,
//  pour que le jeu fonctionne toujours.
// =====================================================================

import { REGLAGES, PERIODES, libellePeriode } from "./config.js";
import { nouveauCanvas } from "./pixelart.js";

// Rempli au démarrage (main.js) : IMAGES_EXPO[période][image]
//   = { titre, vignette (canvas), grand (canvas), temporaire (true si visuel temporaire) }
export const IMAGES_EXPO = [];

// Nom du sprite KAPLAY d'une œuvre : "oeuvre-<période>-<image>-<taille>"
// taille = "vignette" (dans le cadre) ou "grand" (vue de près)
export function nomSpriteOeuvre(indexPeriode, indexImage, taille) {
  return `oeuvre-${indexPeriode}-${indexImage}-${taille}`;
}

// Redimensionne une image avec lissage (pour que les photos restent belles
// malgré le mode "pixels nets" du jeu), en gardant ses proportions.
function redimensionner(source, max, lisser) {
  const echelle = Math.min(max.largeur / source.width, max.hauteur / source.height);
  const c = nouveauCanvas(Math.max(1, Math.round(source.width * echelle)),
                          Math.max(1, Math.round(source.height * echelle)));
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = lisser;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, c.width, c.height);
  return c;
}

// Charge une image du disque. Renvoie un canvas, ou null en cas d'échec.
function chargerImageFichier(chemin) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = nouveauCanvas(img.naturalWidth, img.naturalHeight);
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0);
        // Lève une erreur si le navigateur bloque l'image
        // (cas d'une page ouverte en double-cliquant sur index.html)
        ctx.getImageData(0, 0, 1, 1);
        resolve(c);
      } catch (e) {
        console.warn(`Image bloquée par le navigateur : ${chemin}. Lancez le jeu via un petit serveur local (voir LISEZMOI.md).`);
        resolve(null);
      }
    };
    img.onerror = () => {
      console.warn(`Image introuvable : ${chemin} (un visuel temporaire est affiché).`);
      resolve(null);
    };
    img.src = chemin;
  });
}

// Visuel temporaire : un cadre coloré avec "IMAGE A VENIR"
function creerVisuelTemporaire(periode, numero, chemin) {
  const c = nouveauCanvas(192, 128);
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#1f1b2b";
  ctx.fillRect(0, 0, 192, 128);
  ctx.fillStyle = periode.couleur;
  ctx.fillRect(6, 6, 180, 116);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  for (let x = 6; x < 186; x += 12) ctx.fillRect(x, 6, 6, 116); // rayures
  ctx.fillStyle = "#1f1b2b";
  ctx.fillRect(22, 30, 148, 68);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `8px "${REGLAGES.police}", monospace`;
  ctx.fillText("IMAGE A VENIR", 96, 44);
  ctx.fillText(libellePeriode(periode), 96, 62);
  ctx.fillText(`n° ${numero}`, 96, 80);
  return c;
}

// Prépare toutes les images (appelé avant le lancement de KAPLAY)
// et remplit IMAGES_EXPO : pour chaque période, les œuvres prêtes à l'emploi.
export async function preparerImagesExpo() {
  const resultat = await Promise.all(PERIODES.map((periode) =>
    Promise.all(periode.images.map(async (oeuvre, i) => {
      const canvas = await chargerImageFichier(oeuvre.fichier);
      const source = canvas || creerVisuelTemporaire(periode, i + 1, oeuvre.fichier);
      return {
        titre: oeuvre.titre || "",
        vignette: redimensionner(source, REGLAGES.vignetteMax, true),
        grand: redimensionner(source, REGLAGES.grandMax, !!canvas), // visuel temporaire : net
        temporaire: !canvas,
      };
    }))
  ));
  IMAGES_EXPO.splice(0, IMAGES_EXPO.length, ...resultat);
}

// Enregistre les images comme sprites KAPLAY (appelé après kaplay()).
export function chargerSpritesOeuvres() {
  IMAGES_EXPO.forEach((oeuvres, p) => {
    oeuvres.forEach((oeuvre, i) => {
      loadSprite(nomSpriteOeuvre(p, i, "vignette"), oeuvre.vignette);
      loadSprite(nomSpriteOeuvre(p, i, "grand"), oeuvre.grand);
    });
  });
}
