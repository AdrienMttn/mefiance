// =====================================================================
//  LE PINGOUIN (personnage joueur)
//  Déplacement : flèches, ZQSD (clavier AZERTY) ou WASD (QWERTY).
// =====================================================================

import { REGLAGES } from "./config.js";

const TOUCHES = {
  gauche: ["left", "q", "a"],
  droite: ["right", "d"],
  haut:   ["up", "z", "w"],
  bas:    ["down", "s"],
};

function toucheEnfoncee(liste) {
  return liste.some((t) => isKeyDown(t));
}

// Ajoute le pingouin dans la scène à la position donnée (coin haut-gauche).
export function creerPingouin(position) {
  const pingouin = add([
    sprite("pingouin", { anim: "bas-repos" }),
    pos(position),
    // Zone de collision réduite aux pieds : la tête peut passer
    // devant les murs, ce qui donne un effet de profondeur en vue de dessus.
    area({ shape: new Rect(vec2(3, 9), 10, 7) }),
    body(),
    z(10),
    "joueur",
    {
      direction: "bas",   // "bas", "haut" ou "cote"
      bloque: false,      // true pendant qu'on regarde une œuvre
      // Centre des pieds, pratique pour mesurer des distances
      centre() { return this.pos.add(8, 12); },
    },
  ]);

  pingouin.onUpdate(() => {
    let dx = 0, dy = 0;
    if (!pingouin.bloque) {
      if (toucheEnfoncee(TOUCHES.gauche)) dx -= 1;
      if (toucheEnfoncee(TOUCHES.droite)) dx += 1;
      if (toucheEnfoncee(TOUCHES.haut)) dy -= 1;
      if (toucheEnfoncee(TOUCHES.bas)) dy += 1;
    }
    const enMouvement = dx !== 0 || dy !== 0;

    if (enMouvement) {
      // .unit() : même vitesse en diagonale qu'en ligne droite
      pingouin.move(vec2(dx, dy).unit().scale(REGLAGES.vitessePingouin));
      // Choix de l'orientation (le côté l'emporte en diagonale)
      if (dx !== 0) {
        pingouin.direction = "cote";
        pingouin.flipX = dx < 0;
      } else {
        pingouin.direction = dy < 0 ? "haut" : "bas";
      }
    }

    const anim = `${pingouin.direction}-${enMouvement ? "marche" : "repos"}`;
    if (pingouin.getCurAnim()?.name !== anim) pingouin.play(anim);
  });

  return pingouin;
}

// La caméra suit le pingouin sans sortir de la carte.
export function suivreAvecCamera(pingouin, largeurCarte, hauteurCarte) {
  const placer = () => {
    const demiL = width() / 2, demiH = height() / 2;
    const c = pingouin.pos.add(8, 8);
    const x = largeurCarte <= width() ? largeurCarte / 2 : clamp(c.x, demiL, largeurCarte - demiL);
    const y = hauteurCarte <= height() ? hauteurCarte / 2 : clamp(c.y, demiH, hauteurCarte - demiH);
    setCamPos(Math.round(x), Math.round(y));
  };
  placer();
  pingouin.onUpdate(placer);
}

// Petit bandeau d'aide fixé en bas de l'écran.
// Renvoie l'objet texte : on peut changer son contenu avec .text = "..."
export function afficherAide(texte) {
  add([rect(width(), 14), pos(0, height() - 14), color(0, 0, 0), opacity(0.6), fixed(), z(50)]);
  return add([text(texte, { size: 8 }), pos(6, height() - 11), color(255, 255, 255), fixed(), z(51)]);
}
