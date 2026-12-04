// =====================================================================
//  SCÈNE "bonus" : LA COURSE DU TEMPS (mini-jeu de la salle bonus)
//  Le pingouin court et traverse les époques du musée (2006 -> 2046).
//
//  Espace / Z / flèche haut : sauter (encore une fois en l'air = double saut,
//                             garder appuyé = sauter plus haut)
//  S / flèche bas           : glisser sur le ventre (en l'air : plonger)
//  Échap                    : retour au hall
//
//  Réglages, décors et obstacles : src/bonus/course.js
// =====================================================================

import { PERIODES, libellePeriode } from "../config.js";
import { habillerPingouin } from "../accessoires.js";
import { REGLAGES_COURSE as R, DECORS, DECOR_PAR_DEFAUT, OBSTACLES, nomsDecor, tailleObstacle } from "../bonus/course.js";

const ECHELLE = 2;                         // les dessins sont affichés 2 fois plus grands
const TOUCHES_SAUT = ["space", "up", "z", "w"];
const TOUCHES_GLISSE = ["down", "s"];
const X_JOUEUR = 70;
const COOKIE_RECORD = "mefiance_record_course";

const decorDe = (i) => DECORS[PERIODES[i]?.theme] ? PERIODES[i].theme : Object.keys(DECORS).find((t) => DECORS[t] === DECOR_PAR_DEFAUT);
const appuye = (liste) => liste.some((t) => isKeyDown(t));

function lireRecord() {
  const m = document.cookie.match(new RegExp(`${COOKIE_RECORD}=(\\d+)`));
  return m ? Number(m[1]) : 0;
}
function ecrireRecord(metres) {
  document.cookie = `${COOKIE_RECORD}=${metres}; max-age=${400 * 24 * 3600}; path=/; SameSite=Lax`;
}

export function sceneBonus() {
  const W = width(), H = height(), SOL = H - 52;
  setCamPos(W / 2, H / 2);

  // ------------------------------------------------------------------
  //  Décor d'une époque : ciel, 2 silhouettes en parallaxe, sol
  // ------------------------------------------------------------------
  function creerDecor(theme, opaciteDepart, profondeur) {
    const n = nomsDecor(theme), zz = profondeur;
    const objets = [
      add([sprite(n.ciel), pos(0, 0), opacity(opaciteDepart), z(-40 + zz)]),
      ...[0, 1].map(() => add([sprite(n.loin), pos(0, SOL - 112), opacity(opaciteDepart), z(-30 + zz)])),
      ...[0, 1].map(() => add([sprite(n.pres), pos(0, SOL - 86), opacity(opaciteDepart), z(-20 + zz)])),
      add([sprite(n.sol, { tiled: true, width: W + 32, height: H - SOL }), pos(0, SOL), opacity(opaciteDepart), z(-10 + zz)]),
    ];
    return {
      objets,
      defiler(decalage) {
        const [, l1, l2, p1, p2, sol] = objets;
        const placer = (a, b, vitesse) => { const x = -((decalage * vitesse) % 480); a.pos.x = x; b.pos.x = x + 480; };
        placer(l1, l2, 0.15); placer(p1, p2, 0.45);
        sol.pos.x = -(decalage % 32);
      },
      opacite(v) { objets.forEach((o) => { o.opacity = v; }); },
      detruire() { objets.forEach((o) => o.destroy()); },
    };
  }

  // ------------------------------------------------------------------
  //  État de la partie
  // ------------------------------------------------------------------
  let etat = "accueil";           // "accueil" | "course" | "fin"
  let vitesse, decalage, metresBonus, sabliers, epoque, prochainObstacle, tempsFin;
  let record = lireRecord();
  let decor = createDecorEpoque(0);
  let ancienDecor = null;
  const obstacles = [];           // { obj, l, h, bas, x }
  const bonus = [];               // sabliers

  function createDecorEpoque(i) { return creerDecor(decorDe(i), 1, 0); }

  // Le pingouin (avec ses accessoires) et sa version "glissade"
  const joueur = { y: SOL, vy: 0, auSol: true, sauts: 2, glisse: false, sautRelache: true };
  const corps = habillerPingouin(add([sprite("pingouin", { anim: "cote-repos" }), pos(X_JOUEUR, SOL - 16 * ECHELLE), scale(ECHELLE), z(10)]));
  const glisse = add([sprite("course-glisse"), pos(X_JOUEUR, SOL - 8 * ECHELLE), scale(ECHELLE), z(10)]);
  glisse.hidden = true;
  const ombre = add([rect(22, 3), pos(X_JOUEUR + 16, SOL), anchor("center"), color(0, 0, 0), opacity(0.25), scale(1), z(9)]);

  // ------------------------------------------------------------------
  //  Interface
  // ------------------------------------------------------------------
  const texteDistance = add([text("", { size: 8 }), pos(10, 10), color("#ffffff"), z(50)]);
  const texteRecord = add([text("", { size: 8 }), pos(W - 10, 10), anchor("topright"), color("#f6d66b"), z(50)]);
  const iconeSablier = add([sprite("course-sablier"), pos(10, 24), scale(1.5), z(50)]);
  const texteSabliers = add([text("", { size: 8 }), pos(24, 26), color("#f6d66b"), z(50)]);
  const fondBandeau = add([rect(W, 14), pos(0, H - 14), color(0, 0, 0), opacity(0.6), z(50)]);
  const aide = add([text("", { size: 8 }), pos(6, H - 11), color("#ffffff"), z(51)]);
  const panneau = [];             // fenêtre d'accueil ou de fin
  const banniere = add([text("", { size: 16, align: "center" }), pos(W / 2, 70), anchor("center"), color("#ffffff"), opacity(0), z(60)]);
  const sousBanniere = add([text("", { size: 8 }), pos(W / 2, 92), anchor("center"), color("#ffffff"), opacity(0), z(60)]);

  const metres = () => Math.floor(decalage / R.pixelsParMetre) + metresBonus;

  function afficherPanneau(lignes) {
    panneau.forEach((o) => o.destroy());
    panneau.length = 0;
    const hauteur = lignes.length * 16 + 20;
    panneau.push(add([rect(300, hauteur), pos(W / 2, 112), anchor("center"), color("#1d1b2e"), opacity(0.9), outline(2, rgb("#e0b04a")), z(70)]));
    lignes.forEach(([texte, couleur, taille], i) => {
      panneau.push(add([text(texte, { size: taille || 8 }), pos(W / 2, 112 - hauteur / 2 + 18 + i * 16), anchor("center"), color(couleur || "#ffffff"), z(71)]));
    });
  }

  function annoncerEpoque(i) {
    banniere.text = libellePeriode(PERIODES[i]);
    banniere.color = rgb(PERIODES[i].couleur);
    sousBanniere.text = `EPOQUE ${i + 1} / ${PERIODES.length}`;
    [banniere, sousBanniere].forEach((o) => { o.opacity = 1; tween(1, 0, 2.2, (v) => { o.opacity = v; }, easings.easeInQuad); });
  }

  // ------------------------------------------------------------------
  //  Démarrage, fin, retour au hall
  // ------------------------------------------------------------------
  function reinitialiser() {
    vitesse = R.vitesseDepart; decalage = 0; metresBonus = 0; sabliers = 0; epoque = 0;
    prochainObstacle = W * 0.8;
    obstacles.splice(0).forEach((o) => o.obj.destroy());
    bonus.splice(0).forEach((o) => o.obj.destroy());
    ancienDecor?.detruire(); ancienDecor = null;
    decor.detruire(); decor = createDecorEpoque(0);
    Object.assign(joueur, { y: SOL, vy: 0, auSol: true, sauts: 2, glisse: false });
  }

  function accueil() {
    etat = "accueil";
    reinitialiser();
    corps.play("cote-repos");
    afficherPanneau([
      ["SALLE BONUS", "#8a7a9a"],
      ["LA COURSE DU TEMPS", "#f6d66b", 16],
      [""],
      ["Traverse les epoques de 2006 a 2046 !"],
      ["Espace : sauter (2 fois = double saut)"],
      ["S / bas : glisser sous les obstacles"],
      ["Ramasse les sabliers : +" + R.pointsSablier + " m", "#f6d66b"],
      [""],
      [`Record : ${record} m`, "#f6d66b"],
    ]);
    aide.text = "Espace : commencer      Echap : retour au hall";
  }

  function demarrer() {
    reinitialiser();
    panneau.forEach((o) => o.destroy());
    etat = "course";
    corps.play("cote-marche");
    annoncerEpoque(0);
    aide.text = "Espace : sauter   S : glisser   Echap : hall";
  }

  function perdre() {
    etat = "fin";
    tempsFin = time();
    shake(8);
    corps.play("bas-repos");
    const score = metres();
    const nouveauRecord = score > record;
    if (nouveauRecord) { record = score; ecrireRecord(score); }
    afficherPanneau([
      ["OUILLE !", "#ff6f61", 16],
      [""],
      [`Distance : ${score} m`],
      [`Sabliers : ${sabliers}`],
      [`Epoque atteinte : ${libellePeriode(PERIODES[epoque])}`, PERIODES[epoque].couleur],
      [""],
      [nouveauRecord ? "NOUVEAU RECORD !" : `Record : ${record} m`, "#f6d66b"],
    ]);
    aide.text = "Espace : rejouer      Echap : retour au hall";
  }

  onKeyPress("escape", () => go("hall", { depuisBonus: true }));
  onKeyPress(TOUCHES_SAUT, () => {
    if (etat === "accueil") return demarrer();
    if (etat === "fin") { if (time() - tempsFin > 0.6) demarrer(); return; }
    // Saut, puis double saut en l'air
    if (joueur.sauts > 0 && !joueur.glisse) {
      joueur.vy = -(joueur.auSol ? R.forceSaut : R.forceDoubleSaut);
      joueur.auSol = false;
      joueur.sauts--;
    }
  });

  // ------------------------------------------------------------------
  //  Apparition des obstacles et des sabliers
  // ------------------------------------------------------------------
  function ajouterObstacle(nom, x, basY) {
    const { l, h } = tailleObstacle(nom);
    const o = OBSTACLES[nom];
    const obj = add([sprite(`course-${nom}`, { frame: 0 }), pos(x + (l * ECHELLE) / 2, basY - (h * ECHELLE) / 2),
      anchor("center"), scale(ECHELLE), rotate(0), z(8)]);
    obstacles.push({ obj, nom, l: l * ECHELLE, h: h * ECHELLE, roule: o.roule, images: o.images.length });
    return l * ECHELLE;
  }

  function creerVague() {
    const d = DECORS[decorDe(epoque)] || DECOR_PAR_DEFAUT;
    const x = W + 20;
    if (metres() > R.airApres && rand() < 0.3) {
      // Obstacle volant : bas (il faut glisser) ou haut (il ne faut pas sauter)
      const hauteur = rand() < 0.6 ? SOL - 16 : SOL - 50;
      ajouterObstacle(choose(d.volants), x, hauteur);
    } else {
      let largeur = ajouterObstacle(choose(d.obstacles), x, SOL);
      if (vitesse > 300 && rand() < 0.35) largeur += ajouterObstacle(choose(d.obstacles), x + largeur + 4, SOL); // obstacle double
    }
    // Sablier entre deux obstacles
    const ecart = vitesse * rand(0.85, 1.5) + 150;
    if (rand() < R.chanceSablier) {
      const obj = add([sprite("course-sablier"), pos(x + ecart / 2, choose([SOL - 24, SOL - 62, SOL - 96])), anchor("center"), scale(ECHELLE), z(8)]);
      bonus.push({ obj });
    }
    prochainObstacle = ecart;
  }

  // ------------------------------------------------------------------
  //  Boucle de jeu
  // ------------------------------------------------------------------
  const chevauche = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
  function boiteJoueur() {
    return joueur.glisse
      ? { x1: X_JOUEUR + 2, x2: X_JOUEUR + 30, y1: joueur.y - 12, y2: joueur.y }
      : { x1: X_JOUEUR + 8, x2: X_JOUEUR + 24, y1: joueur.y - 26, y2: joueur.y };
  }
  const boite = (obj, l, h, marge) => ({ x1: obj.pos.x - l / 2 + marge, x2: obj.pos.x + l / 2 - marge, y1: obj.pos.y - h / 2 + marge, y2: obj.pos.y + h / 2 - marge });

  onUpdate(() => {
    const t = Math.min(dt(), 0.05);
    if (etat === "accueil") { decalage += 40 * t; decor.defiler(decalage); return; }
    if (etat === "fin") return;

    // Vitesse et défilement
    vitesse = Math.min(R.vitesseMax, vitesse + R.acceleration * t);
    decalage += vitesse * t;
    decor.defiler(decalage);
    ancienDecor?.defiler(decalage);
    corps.animSpeed = vitesse / 160;

    // Changement d'époque : le nouveau décor apparaît en fondu
    const nouvelle = Math.min(PERIODES.length - 1, Math.floor((metres() - metresBonus) / R.metresParEpoque));
    if (nouvelle !== epoque) {
      epoque = nouvelle;
      ancienDecor?.detruire();
      ancienDecor = decor;
      decor = creerDecor(decorDe(epoque), 0, 1);
      decor.defiler(decalage);
      const arrivant = decor, partant = ancienDecor;
      tween(0, 1, 1.5, (v) => arrivant.opacite(v)).onEnd(() => {
        if (ancienDecor === partant) { partant.detruire(); ancienDecor = null; }
        arrivant.objets.forEach((o) => { o.z -= 1; }); // il redevient le décor "du dessous"
      });
      annoncerEpoque(epoque);
    }

    // Saut et glissade
    const sautTenu = appuye(TOUCHES_SAUT), glisseTenu = appuye(TOUCHES_GLISSE);
    let g = R.gravite;
    if (joueur.vy < 0 && sautTenu) g *= R.planeur;        // garder la touche = sauter plus haut
    if (!joueur.auSol && glisseTenu) g *= 3;              // plonger vers le sol
    joueur.vy += g * t;
    joueur.y += joueur.vy * t;
    if (joueur.y >= SOL) { joueur.y = SOL; joueur.vy = 0; joueur.auSol = true; joueur.sauts = 2; }
    joueur.glisse = joueur.auSol && glisseTenu;

    corps.hidden = joueur.glisse;
    glisse.hidden = !joueur.glisse;
    corps.pos.y = joueur.y - 16 * ECHELLE;
    glisse.pos.y = joueur.y - 8 * ECHELLE;
    const anim = joueur.auSol ? "cote-marche" : "cote-repos";
    if (corps.getCurAnim()?.name !== anim) corps.play(anim);
    ombre.scale = vec2(Math.max(0.3, 1 - (SOL - joueur.y) / 140));

    // Obstacles
    prochainObstacle -= vitesse * t;
    if (prochainObstacle <= 0) creerVague();
    const moi = boiteJoueur();
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.obj.pos.x -= vitesse * t;
      if (o.roule) o.obj.angle -= vitesse * t * 2.2;
      if (o.images > 1) o.obj.frame = Math.floor(time() * 6) % o.images;
      if (chevauche(moi, boite(o.obj, o.l, o.h, 3))) return perdre();
      if (o.obj.pos.x < -60) { o.obj.destroy(); obstacles.splice(i, 1); }
    }
    for (let i = bonus.length - 1; i >= 0; i--) {
      const b = bonus[i];
      b.obj.pos.x -= vitesse * t;
      b.obj.frame = Math.floor(time() * 3) % 2;
      if (chevauche(moi, boite(b.obj, 14, 14, -2))) {
        sabliers++; metresBonus += R.pointsSablier;
        add([text(`+${R.pointsSablier}`, { size: 8 }), pos(b.obj.pos), anchor("center"), color("#f6d66b"), opacity(1), lifespan(0.6, { fade: 0.4 }), move(UP, 40), z(55)]);
        b.obj.destroy(); bonus.splice(i, 1);
      } else if (b.obj.pos.x < -30) { b.obj.destroy(); bonus.splice(i, 1); }
    }
  });

  // Interface mise à jour à chaque image
  onUpdate(() => {
    texteDistance.text = `${String(etat === "accueil" ? 0 : metres()).padStart(5, "0")} m`;
    texteRecord.text = `RECORD ${record} m`;
    texteSabliers.text = `x ${sabliers ?? 0}`;
  });

  accueil();
}
