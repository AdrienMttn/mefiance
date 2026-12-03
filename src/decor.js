// =====================================================================
//  DÉCOR : petites fonctions partagées par le hall et les salles
// =====================================================================

// Cherche le rectangle (en tuiles) occupé par un caractère du plan
export function trouverBloc(plan, caractere) {
  let x1 = Infinity, y1 = Infinity, x2 = -1, y2 = -1;
  plan.forEach((ligne, y) => [...ligne].forEach((c, x) => {
    if (c !== caractere) return;
    x1 = Math.min(x1, x); y1 = Math.min(y1, y);
    x2 = Math.max(x2, x); y2 = Math.max(y2, y);
  }));
  if (x2 < 0) return null;
  return { x: x1, y: y1, largeur: x2 - x1 + 1, hauteur: y2 - y1 + 1 };
}

// Ajoute un objet infranchissable (le pingouin le heurte)
export function ajouterObstacle(composants, zone) {
  return add([...composants, area(zone ? { shape: zone } : {}), body({ isStatic: true })]);
}

// Plaque dorée affichant les dates d'une période
export function ajouterPlaque(centreX, y, libelle, couleurAccent) {
  const largeur = libelle.length * 8 + 10;
  add([rect(largeur, 14), pos(centreX, y), anchor("top"), color("#2b1d12"), outline(1, rgb("#f2c14e")), z(5)]);
  add([rect(largeur - 4, 2), pos(centreX, y + 11), anchor("top"), color(couleurAccent), z(6)]);
  add([text(libelle, { size: 8 }), pos(centreX, y + 3), anchor("top"), color("#f6d66b"), z(7)]);
}
