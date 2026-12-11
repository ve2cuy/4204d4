// Présentations animées des modules (gabarit _layouts/presentation.html, styles assets/css/presentation.css).
// Chaque <section class="scene" data-titre="…" data-duree="12"> de la page est une scène; ses éléments
// animés portent data-a="…" et leur moment de départ dans --t (voir GUIDE.md, « Présentations animées »).
//
// Narration : le texte de chaque scène est dans son <p class="narration">; il sert aux sous-titres et à
// la liste « Texte de la narration ». Quand un fichier audio existe pour une scène
// (Presentations/audio/<numéro>/01.mp3, 02.mp3…; la liste est écrite par le gabarit dans #p-audio), il est
// joué avec la scène, et la scène s'étire ou se resserre pour suivre la voix (--k).
//
// Adresse : ?scene=3 ouvre à la scène 3, ?scene=3&t=4.5 s'y arrête à 4,5 s (pour vérifier une image).
"use strict";

(function () {
  const lecteur = document.getElementById("lecteur");
  if (!lecteur) return;
  const scenes = [...lecteur.querySelectorAll(".scene")];
  if (!scenes.length) return;
  const id = (x) => document.getElementById(x);
  const el = (tag, cls, texte) => { const e = document.createElement(tag); if (cls) e.className = cls; if (texte != null) e.textContent = texte; return e; };
  const deux = (n) => String(n).padStart(2, "0");
  const mmss = (s) => Math.floor(s / 60) + ":" + deux(Math.floor(s % 60));
  const borne = (x, a, b) => Math.min(b, Math.max(a, x));

  const LARGEUR = 1600;      // largeur du canevas, en pixels de dessin
  const AVANCE = 0.35;       // silence avant la voix, au début de chaque scène (secondes)
  const QUEUE = 0.9;         // temps laissé après la voix, avant la scène suivante
  const CLE = "ve2cuy-presentation";

  const cadre = id("p-cadre"), canevas = id("p-canevas"), fin = id("p-fin");
  const stBoite = id("p-soustitres"), stTexte = stBoite.querySelector("span");
  const bJouer = id("p-jouer"), bSt = id("p-st"), bSon = id("p-son"), bEcran = id("p-ecran");
  const progres = id("p-progres"), temps = id("p-temps"), compteur = id("p-compteur");

  // ----- Données des scènes -----
  const titres = scenes.map((s, n) => s.dataset.titre || "Scène " + (n + 1));
  const prevues = scenes.map((s) => Math.max(2, parseFloat(s.dataset.duree) || 10));   // durées écrites dans la page
  const durees = [...prevues];                                                        // durées réelles (avec la voix)
  const textes = scenes.map((s) => { const p = s.querySelector(".narration"); return p ? p.textContent.replace(/\s+/g, " ").trim() : ""; });
  scenes.forEach((s) => s.setAttribute("aria-hidden", "true"));

  // Sous-titres : le texte, coupé en phrases (et les longues phrases, près de leur milieu, à une
  // ponctuation); chaque morceau reste affiché en proportion de sa longueur.
  function couper(texte) {
    const phrases = texte.match(/.+?(?:[.!?…](?=\s|$)|$)/g) || [];
    const morceaux = [];
    for (let p of phrases) {
      p = p.trim();
      if (!p) continue;
      if (p.length <= 92) { morceaux.push(p); continue; }
      let coupe = -1, ecart = Infinity;
      for (const m of p.matchAll(/[;:,](?=\s)/g)) {
        const pos = m.index + 1, e = Math.abs(pos - p.length / 2);
        if (e < ecart && pos > 24 && p.length - pos > 24) { ecart = e; coupe = pos; }
      }
      if (coupe < 0) morceaux.push(p); else morceaux.push(p.slice(0, coupe).trim(), p.slice(coupe).trim());
    }
    return morceaux;
  }
  const morceaux = textes.map(couper);
  function sousTitre(n, t) {
    const m = morceaux[n];
    if (!m.length) return "";
    const piste = pistes[n];
    const debut = AVANCE, finVoix = piste && piste.pret ? AVANCE + piste.audio.duration : durees[n] - 0.6;
    if (t < debut - 0.05) return "";
    const total = m.reduce((a, x) => a + x.length + 6, 0);
    let c = ((t - debut) / Math.max(0.1, finVoix - debut)) * total;
    for (const x of m) { c -= x.length + 6; if (c < 0) return x; }
    return m[m.length - 1];
  }

  // ----- Narration : un fichier audio par scène, s'il existe -----
  const pistes = {};
  let avecSon = false;
  try {
    for (const url of JSON.parse(id("p-audio").textContent)) {
      const m = String(url).match(/(?:^|\/)(\d+)\.(mp3|m4a|ogg|opus|wav)$/i);
      const n = m ? parseInt(m[1], 10) - 1 : -1;
      if (!scenes[n] || pistes[n]) continue;
      const audio = new Audio();
      audio.preload = "auto";
      const piste = pistes[n] = { audio, pret: false, url };
      audio.addEventListener("loadedmetadata", () => {
        if (!isFinite(audio.duration)) return;
        piste.pret = true;
        // La scène suit la voix : ses départs (--t) sont multipliés par --k.
        const k = borne((AVANCE + audio.duration + QUEUE) / prevues[n], 0.8, 2.5);
        durees[n] = Math.max(prevues[n] * k, AVANCE + audio.duration + QUEUE);
        scenes[n].style.setProperty("--k", k.toFixed(4));
        if (n === i) activer(i, Math.min(t, durees[i] - 0.05));
        segments();
      });
      audio.src = url;
      avecSon = true;
    }
  } catch (e) {}

  // ----- État -----
  let i = 0, t = 0, lecture = false, fini = false, dernier = 0;
  let prefs = { st: true, son: true };
  try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) {}
  const retenir = () => { try { localStorage.setItem(CLE, JSON.stringify(prefs)); } catch (e) {} };

  // ----- Avancement : un segment par scène -----
  let segs = [];
  function segments() {
    if (!segs.length) {
      scenes.forEach((s, n) => {
        const b = el("button", "p-seg");
        b.type = "button";
        b.dataset.titre = deux(n + 1) + " · " + titres[n];
        b.setAttribute("aria-label", "Scène " + (n + 1) + " : " + titres[n]);
        b.append(el("i"));
        b.addEventListener("click", (ev) => {
          const r = b.getBoundingClientRect();
          // Au clavier (pas de position), ou tout au début du segment : le début de la scène
          const f = ev.detail ? borne((ev.clientX - r.left) / r.width, 0, 0.98) : 0;
          aller(n, f < 0.06 ? 0 : f * durees[n]);
        });
        progres.append(b);
        segs.push(b);
      });
    }
    segs.forEach((b, n) => { b.style.flexGrow = durees[n].toFixed(2); });
    const total = durees.reduce((a, b) => a + b, 0);
    const resume = id("p-resume");
    if (resume) resume.textContent = Math.floor(total / 60) + " min " + deux(Math.round(total % 60)) + " · " + scenes.length + " scènes" + (avecSon ? " · narration" : "");
    afficher(true);
  }

  // ----- Affichage (à chaque image pendant la lecture) -----
  let vu = {};
  function afficher(tout) {
    const total = durees.reduce((a, b) => a + b, 0);
    const ecoule = durees.slice(0, i).reduce((a, b) => a + b, 0) + Math.min(t, durees[i]);
    segs.forEach((b, n) => {
      const p = n < i ? 1 : n > i ? 0 : borne(t / durees[n], 0, 1);
      if (tout || b._p !== p) { b._p = p; b.style.setProperty("--p", p.toFixed(4)); }
      b.classList.toggle("courante", n === i);
    });
    const txt = mmss(fini ? total : ecoule) + " / " + mmss(total);
    if (vu.temps !== txt) temps.textContent = vu.temps = txt;
    const cpt = deux(i + 1) + " / " + deux(scenes.length) + " · " + titres[i];
    if (vu.cpt !== cpt) { compteur.textContent = vu.cpt = cpt; document.querySelectorAll("#p-texte li").forEach((li, n) => li.classList.toggle("courante", n === i)); }
    const st = lecteur.classList.contains("commence") && !fini ? sousTitre(i, t) : "";
    if (vu.st !== st) stTexte.textContent = vu.st = st;
  }

  // ----- Scènes -----
  // Rend la scène n active, à « pos » secondes de son début : ses animations repartent, décalées de pos.
  function activer(n, pos) {
    pos = borne(pos || 0, 0, durees[n] - 0.05);
    scenes.forEach((s, j) => { if (j !== n && !s.classList.contains("sortante")) s.classList.remove("active"); });
    const s = scenes[n];
    s.classList.remove("active", "sortante");
    s.style.setProperty("--pos", pos.toFixed(3) + "s");
    void s.offsetWidth;                      // relance les animations CSS
    s.classList.add("active");
    i = n; t = pos;
    for (const k in pistes) if (+k !== n) { pistes[k].audio.pause(); }
    synchroniser(true);
    afficher(true);
  }
  // Changement de scène, avec un fondu de la scène quittée. Demandé pendant une pause (bouton, clavier,
  // barre d'avancement), il relance la lecture : au début d'une scène, rien n'est encore affiché.
  function aller(n, pos) {
    n = borne(n, 0, scenes.length - 1);
    if (fini) { fini = false; fin.hidden = true; }
    lecteur.classList.add("commence");
    const avant = scenes[i];
    if (n !== i) {
      avant.classList.add("sortante");
      setTimeout(() => { if (scenes[i] !== avant) avant.classList.remove("active"); avant.classList.remove("sortante"); }, 400);
    }
    activer(n, pos);
    if (!lecture) jouer();
  }

  // La voix suit l'horloge de la scène.
  function synchroniser(force) {
    const piste = pistes[i];
    if (!piste || !piste.pret) return;
    const a = piste.audio, pos = t - AVANCE;
    a.muted = !prefs.son;
    if (!lecture || pos < 0 || pos >= a.duration - 0.05) { if (!a.paused) a.pause(); if (pos < 0 && a.currentTime) a.currentTime = 0; return; }
    if (force || Math.abs(a.currentTime - pos) > 0.3) a.currentTime = pos;
    if (a.paused) { const p = a.play(); if (p && p.catch) p.catch(() => {}); }
  }

  function jouer() {
    if (fini) { fini = false; fin.hidden = true; activer(0, 0); }
    lecture = true; dernier = performance.now();
    lecteur.classList.add("lecture", "commence");
    bJouer.setAttribute("aria-label", "Pause");
    synchroniser(true);
    requestAnimationFrame(boucle);
  }
  function pause() {
    lecture = false;
    lecteur.classList.remove("lecture");
    bJouer.setAttribute("aria-label", "Lecture");
    for (const k in pistes) pistes[k].audio.pause();
    afficher();
  }
  const basculer = () => (lecture ? pause() : jouer());

  function boucle(maintenant) {
    if (!lecture) return;
    let dt = (maintenant - dernier) / 1000;
    dernier = maintenant;
    if (dt < 0 || dt > 0.5) dt = 0.016;
    t += dt;
    if (t >= durees[i]) {
      if (i < scenes.length - 1) aller(i + 1, 0);
      else { t = durees[i]; fini = true; pause(); fin.hidden = false; afficher(true); return; }
    } else synchroniser(false);
    afficher();
    requestAnimationFrame(boucle);
  }

  // ----- Mise à l'échelle du canevas -----
  const echelle = () => canevas.style.setProperty("--e", (cadre.clientWidth / LARGEUR).toFixed(5));
  if ("ResizeObserver" in window) new ResizeObserver(echelle).observe(cadre);
  addEventListener("resize", echelle);
  echelle();

  // ----- Commandes -----
  function reglerSt() { lecteur.classList.toggle("sans-st", !prefs.st); bSt.setAttribute("aria-pressed", String(prefs.st)); }
  function reglerSon() { bSon.hidden = !avecSon; bSon.setAttribute("aria-pressed", String(prefs.son)); for (const k in pistes) pistes[k].audio.muted = !prefs.son; }
  const pleinEcran = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (lecteur.requestFullscreen) lecteur.requestFullscreen().catch(() => {}); };

  cadre.addEventListener("click", (ev) => { if (ev.target.closest("a, .p-fin")) return; basculer(); });
  cadre.addEventListener("dblclick", (ev) => { if (!ev.target.closest("a, button, .p-fin")) pleinEcran(); });
  bJouer.addEventListener("click", basculer);
  id("p-prec").addEventListener("click", () => aller(t > 2 || i === 0 ? i : i - 1, 0));
  id("p-suiv").addEventListener("click", () => aller(i + 1, 0));
  id("p-revoir").addEventListener("click", () => { fini = false; fin.hidden = true; activer(0, 0); jouer(); });
  bSt.addEventListener("click", () => { prefs.st = !prefs.st; retenir(); reglerSt(); });
  bSon.addEventListener("click", () => { prefs.son = !prefs.son; retenir(); reglerSon(); });
  bEcran.addEventListener("click", pleinEcran);
  if (!document.fullscreenEnabled) bEcran.hidden = true;

  addEventListener("keydown", (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const cible = ev.target;
    if (cible.closest && cible.closest("input, textarea, select, [contenteditable]")) return;
    // Espace : lecture ou pause, même après un clic sur un bouton du lecteur (qui garde le focus).
    // Hors du lecteur, un bouton ou un lien garde son rôle habituel.
    const ailleurs = cible.closest && cible.closest("button, a, summary") && !cible.closest(".p-lecteur");
    const touche = ev.key.toLowerCase();
    if ((touche === " " || touche === "k") && !(touche === " " && ailleurs)) { ev.preventDefault(); basculer(); }
    else if (touche === "arrowright") { ev.preventDefault(); aller(i + 1, 0); }
    else if (touche === "arrowleft") { ev.preventDefault(); aller(t > 2 || i === 0 ? i : i - 1, 0); }
    else if (touche === "home") { ev.preventDefault(); aller(0, 0); }
    else if (touche === "c") { prefs.st = !prefs.st; retenir(); reglerSt(); }
    else if (touche === "m" && avecSon) { prefs.son = !prefs.son; retenir(); reglerSon(); }
    else if (touche === "f") pleinEcran();
  });
  // Sur un bouton du lecteur, l'espace relâché ne doit pas en plus activer ce bouton.
  addEventListener("keyup", (ev) => { if (ev.key === " " && ev.target.closest && ev.target.closest(".p-lecteur button")) ev.preventDefault(); });
  // Onglet caché : les animations CSS continueraient sans l'horloge du lecteur.
  document.addEventListener("visibilitychange", () => { if (document.hidden && lecture) pause(); });

  // ----- Texte de la narration, sous le lecteur -----
  const liste = id("p-texte");
  if (liste) {
    scenes.forEach((s, n) => {
      const li = el("li"), tete = el("div", "p-texte-tete"), b = el("button");
      b.type = "button";
      b.append(el("b", "", deux(n + 1)), document.createTextNode(titres[n]));
      b.addEventListener("click", () => { aller(n, 0); cadre.scrollIntoView({ behavior: "smooth", block: "center" }); });
      const fichier = el("code", pistes[n] ? "present" : "", (pistes[n] ? "narration : " : "narration à venir : ") + deux(n + 1) + ".mp3");
      tete.append(b, fichier);
      li.append(tete, el("p", "", textes[n]));
      liste.append(li);
    });
  }

  // ----- Titres : initiales des mots principaux en couleur, comme sur l'accueil -----
  lecteur.querySelectorAll(".titre-auto").forEach((h) => {
    let c = 0;
    const couleurs = ["c-cyan", "c-amber", "c-violet", "c-green"];
    h.innerHTML = h.textContent.replace(/(^|\s)(\p{L})(\p{L}{3,})/gu, (tout, esp, ini, suite) =>
      esp + '<span class="' + couleurs[c++ % 4] + '">' + ini + "</span>" + suite);
  });

  // ----- Départ -----
  reglerSt(); reglerSon(); segments();
  const params = new URLSearchParams(location.search);
  const depart = parseInt(params.get("scene"), 10);
  if (depart >= 1 && depart <= scenes.length) {
    lecteur.classList.add("commence");
    activer(depart - 1, parseFloat(params.get("t")) || 0);
  } else activer(0, 0);
})();
