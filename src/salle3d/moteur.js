// =====================================================================
//  MOTEUR "FAUSSE 3D" (raycasting, façon Doom classique)
//  Dessine la vue à la première personne pixel par pixel dans un canvas.
//  La scène salle.js envoie ensuite ce canvas à KAPLAY à chaque image.
//
//  Repère : la salle est une grille (carte), 1 case = 1 unité.
//  x vers la droite (est), y vers le bas de la carte (sud).
// =====================================================================

import { nouveauCanvas } from "../pixelart.js";

export const VUE = {
  champ: 0.66,       // largeur du champ de vision (0.66 = environ 66°)
  hauteurMur: 1.6,   // hauteur des murs (en cases)
  oeil: 0.6,         // hauteur des yeux du pingouin (il est petit !)
};

// Texture = { l, h, px } : px est un Uint32Array de pixels (format ABGR)
export function texture(canvas) {
  const ctx = canvas.getContext("2d");
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  return { l: canvas.width, h: canvas.height, px: new Uint32Array(data.buffer.slice(0)) };
}

// Couleur "#rrggbb" -> [r, g, b]
export function rgbDe(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;

export class Moteur3D {
  constructor(largeur, hauteur) {
    this.L = largeur;
    this.H = hauteur;
    this.canvas = nouveauCanvas(largeur, hauteur);
    this.ctx = this.canvas.getContext("2d");
    this.image = this.ctx.createImageData(largeur, hauteur);
    this.buf = new Uint32Array(this.image.data.buffer);
    this.zbuf = new Float32Array(largeur);
    this.proj = (largeur / 2) / VUE.champ; // pixels par unité à distance 1
  }

  // Écrit un pixel en l'assombrissant avec la distance (brouillard)
  // f = 1 : couleur pure ; f = 0 : couleur du brouillard
  static ombrer(c, f, br, bg, bb) {
    const g = 1 - f;
    return pack(
      ((c & 255) * f + br * g) | 0,
      (((c >> 8) & 255) * f + bg * g) | 0,
      (((c >> 16) & 255) * f + bb * g) | 0,
    );
  }

  // salle : voir construireSalle() dans salle3d/salle.js
  // cam   : { x, y, angle, balancement }
  rendre(salle, cam, t) {
    const { L, H, buf, zbuf, proj } = this;
    const dirX = Math.cos(cam.angle), dirY = Math.sin(cam.angle);
    const planX = -dirY * VUE.champ, planY = dirX * VUE.champ;
    const horizon = Math.round(H / 2 + (cam.balancement || 0));
    const oeil = VUE.oeil, haut = VUE.hauteurMur - VUE.oeil;
    const [br, bg, bb] = salle.brouillard;
    const portee = salle.portee;

    // ---------- 1. Sol et plafond (ou ciel) ----------
    const r0x = dirX - planX, r0y = dirY - planY;
    const r1x = dirX + planX, r1y = dirY + planY;
    for (let y = 0; y < H; y++) {
      const sol = y >= horizon;
      if (!sol && salle.ciel) { this.rangeeCiel(salle.ciel, cam, y, horizon, t); continue; }
      const p = sol ? y - horizon + 0.5 : horizon - y - 0.5;
      const dist = (sol ? oeil : haut) * proj / p;
      const f = Math.max(0, 1 - dist / portee);
      const pasX = dist * (r1x - r0x) / L, pasY = dist * (r1y - r0y) / L;
      let fx = cam.x + dist * r0x, fy = cam.y + dist * r0y;
      const surf = sol ? salle.sol : salle.plafond;
      const tex = surf.tex, masque = tex.l - 1, ligne = y * L;
      const effet = surf.effet;
      for (let x = 0; x < L; x++) {
        let c = tex.px[((fy * tex.h) & masque) * tex.l + ((fx * tex.l) & masque)];
        if (effet) c = effet(c, fx, fy, t);
        buf[ligne + x] = Moteur3D.ombrer(c, f, br, bg, bb);
        fx += pasX; fy += pasY;
      }
    }

    // Astre dans le ciel (la Terre vue de la Lune, par exemple)
    if (salle.ciel?.astre) this.dessinerAstre(salle.ciel.astre, cam, horizon, t);

    // ---------- 2. Murs ----------
    const carte = salle.carte;
    for (let x = 0; x < L; x++) {
      const camX = 2 * x / L - 1;
      const rx = dirX + planX * camX, ry = dirY + planY * camX;
      let mx = Math.floor(cam.x), my = Math.floor(cam.y);
      const dx = Math.abs(1 / rx), dy = Math.abs(1 / ry);
      const pasX = rx < 0 ? -1 : 1, pasY = ry < 0 ? -1 : 1;
      let sx = (rx < 0 ? cam.x - mx : mx + 1 - cam.x) * dx;
      let sy = (ry < 0 ? cam.y - my : my + 1 - cam.y) * dy;
      let cote = 0, car = ".";
      for (let i = 0; i < 64; i++) {
        if (sx < sy) { sx += dx; mx += pasX; cote = 0; } else { sy += dy; my += pasY; cote = 1; }
        car = carte[my]?.[mx] ?? "#";
        if (car !== ".") break;
      }
      const dist = cote === 0 ? sx - dx : sy - dy;
      zbuf[x] = dist;

      const mur = salle.murs[car] || salle.murs["#"];
      let u = cote === 0 ? cam.y + dist * ry : cam.x + dist * rx;
      u -= Math.floor(u);
      if ((cote === 0 && rx < 0) || (cote === 1 && ry > 0)) u = 1 - u;
      if (mur.cases) u = (mx - mur.debutX + u) / mur.cases; // tableau sur plusieurs cases

      const tex = mur.tex;
      const tx = Math.min(tex.l - 1, (u * tex.l) | 0);
      const hautY = horizon - haut * proj / dist, basY = horizon + oeil * proj / dist;
      const y0 = Math.max(0, Math.ceil(hautY)), y1 = Math.min(H, Math.ceil(basY));
      let f = Math.max(0, 1 - dist / portee) * (cote === 1 ? 1 : 0.78);
      if (mur.eclaire) f = Math.max(f, 0.92); // le tableau est éclairé par des spots
      const echelle = tex.h / (basY - hautY);
      for (let y = y0; y < y1; y++) {
        const ty = Math.min(tex.h - 1, ((y - hautY) * echelle) | 0);
        buf[y * L + x] = Moteur3D.ombrer(tex.px[ty * tex.l + tx], f, br, bg, bb);
      }
    }

    // ---------- 3. Objets (sprites toujours tournés vers nous) ----------
    const inv = 1 / (planX * dirY - dirX * planY);
    const visibles = [];
    for (const o of salle.objets) {
      if (o.cache) continue;
      const rx = o.x - cam.x, ry = o.y - cam.y;
      const profondeur = inv * (-planY * rx + planX * ry);
      if (profondeur < (o.particule ? 1 : 0.15)) continue; // une particule collée à l'œil cacherait tout
      visibles.push({ o, profondeur, lat: inv * (dirY * rx - dirX * ry) });
    }
    visibles.sort((a, b) => b.profondeur - a.profondeur);
    for (const v of visibles) this.dessinerObjet(v, horizon, salle);

    this.ctx.putImageData(this.image, 0, 0);
  }

  rangeeCiel(ciel, cam, y, horizon, t) {
    const { L, buf } = this;
    const v = Math.min(1, Math.max(0, y / horizon));
    const [h1, h2] = ciel.degrade;
    const r = h1[0] + (h2[0] - h1[0]) * v, g = h1[1] + (h2[1] - h1[1]) * v, b = h1[2] + (h2[2] - h1[2]) * v;
    const ligne = y * L;
    for (let x = 0; x < L; x++) {
      // Position "absolue" dans le ciel : il tourne avec le regard
      const a = cam.angle + Math.atan((2 * x / L - 1) * VUE.champ);
      const cx = ((a / (Math.PI * 2)) * 1200) | 0;
      let cr = r, cg = g, cb = b;
      if (ciel.voieLactee) {
        const bande = Math.exp(-(((y - 40 - 22 * Math.sin(a * 2)) / 16) ** 2));
        const grain = Math.abs(Math.sin(cx * 12.9898 + y * 78.233) * 43758.5453) % 1;
        cr += bande * (70 + 40 * grain); cg += bande * (40 + 30 * grain); cb += bande * (110 + 50 * grain);
      }
      if (ciel.nuages) {
        const n = Math.sin(cx * 0.03 + t * 0.15) + Math.sin(cx * 0.071 + y * 0.2) + Math.sin(y * 0.11 - cx * 0.02);
        if (n > 1.4 && y < horizon * 0.7) { cr = cg = cb = 245; }
      }
      if (ciel.etoiles) {
        const hsh = Math.abs(Math.sin(((cx % 1200) + 1200) * 91.7 + y * 47.3) * 9871.3) % 1;
        if (hsh < 0.012) {
          const s = 160 + 95 * Math.sin(t * 3 + hsh * 900);
          cr = Math.max(cr, s); cg = Math.max(cg, s); cb = Math.max(cb, s);
        }
      }
      buf[ligne + x] = pack(Math.min(255, cr) | 0, Math.min(255, cg) | 0, Math.min(255, cb) | 0);
    }
  }

  dessinerAstre(astre, cam, horizon, t) {
    const { L, buf } = this;
    let d = astre.direction - cam.angle;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(d) > 1.2) return;
    const cx = L / 2 * (1 + Math.tan(d) / VUE.champ);
    const img = astre.images[Math.floor(t * (astre.fps || 0)) % astre.images.length];
    const taille = astre.taille, x0 = Math.round(cx - taille / 2), y0 = astre.y;
    for (let x = 0; x < taille; x++) {
      const sx = x0 + x;
      if (sx < 0 || sx >= L) continue;
      const tx = (x * img.l / taille) | 0;
      for (let y = 0; y < taille && y0 + y < horizon; y++) {
        const c = img.px[((y * img.h / taille) | 0) * img.l + tx];
        if ((c >>> 24) > 127) buf[(y0 + y) * L + sx] = c;
      }
    }
  }

  dessinerObjet({ o, profondeur, lat }, horizon, salle) {
    const { L, H, buf, zbuf, proj } = this;
    const img = o.images[o.image || 0];
    const hauteur = o.taille * (o.echelle || 1) * proj / profondeur;
    const largeur = hauteur * img.l / img.h;
    const cx = L / 2 * (1 + lat / profondeur);
    const basY = horizon + (VUE.oeil - (o.z || 0)) * proj / profondeur;
    const hautY = basY - hauteur;
    const x0 = Math.max(0, Math.ceil(cx - largeur / 2)), x1 = Math.min(L, Math.ceil(cx + largeur / 2));
    const y0 = Math.max(0, Math.ceil(hautY)), y1 = Math.min(H, Math.ceil(basY));
    if (x0 >= x1 || y0 >= y1) return;
    const [br, bg, bb] = salle.brouillard;
    const f = o.lumineux ? 1 : Math.max(0, 1 - profondeur / salle.portee);
    const additif = o.additif, transparence = o.opacite ?? 1;
    for (let x = x0; x < x1; x++) {
      if (profondeur >= zbuf[x]) continue;
      let tx = ((x - (cx - largeur / 2)) * img.l / largeur) | 0;
      if (o.miroir) tx = img.l - 1 - tx;
      if (tx < 0 || tx >= img.l) continue;
      for (let y = y0; y < y1; y++) {
        const c = img.px[(((y - hautY) * img.h / hauteur) | 0) * img.l + tx];
        if ((c >>> 24) < 128) continue;
        const i = y * L + x;
        if (additif) {
          const d = buf[i], k = transparence;
          buf[i] = pack(
            Math.min(255, (d & 255) + (c & 255) * k) | 0,
            Math.min(255, ((d >> 8) & 255) + ((c >> 8) & 255) * k) | 0,
            Math.min(255, ((d >> 16) & 255) + ((c >> 16) & 255) * k) | 0,
          );
        } else {
          buf[i] = Moteur3D.ombrer(c, f, br, bg, bb);
        }
      }
    }
  }
}
