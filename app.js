// Affiche le site à partir de contenu.json. Pour modifier les textes, on ne touche qu'à contenu.json
// (ou au formulaire Pages CMS, qui modifie ce fichier).
(function () {
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  // Surligne tout ce qui reste « À compléter » / « À confirmer »
  var t = function (s) {
    var h = esc(s);
    return /À compléter|À confirmer|A compléter/i.test(String(s)) ? '<mark class="todo">' + h + "</mark>" : h;
  };
  var safeUrl = function (u) {
    u = String(u || "").trim().replace(/^\/(?=images\/)/, "");
    return /^(https?:|mailto:|tel:|#|\/|images\/)/i.test(u) || /^[\w\-./]+$/.test(u) ? u : "";
  };
  var $ = function (id) { return document.getElementById(id); };
  var setPhoto = function (id, src) {
    var el = $(id), u = safeUrl(src);
    if (!el) return;
    if (u) { el.src = u; el.hidden = false; } else { el.hidden = true; }
  };
  var setHtml = function (id, html) { var el = $(id); if (el) el.innerHTML = html; };

  // Vidéo : lien YouTube (intégré) ou fichier vidéo (mp4) envoyé dans le formulaire
  function youtubeId(u) {
    var m = String(u || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
    return m ? m[1] : "";
  }
  function media(item, titre) {
    var yt = youtubeId(item.youtube || item.video);
    if (yt) return '<div class="media"><iframe src="https://www.youtube-nocookie.com/embed/' + yt + '?rel=0" title="' + esc(titre) + '" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
    var f = safeUrl(item.fichier_video || item.video);
    if (f) return '<div class="media"><video src="' + esc(f) + '" controls playsinline preload="metadata"' + (safeUrl(item.affiche || item.photo) ? ' poster="' + esc(safeUrl(item.affiche || item.photo)) + '"' : "") + "></video></div>";
    var img = safeUrl(item.affiche || item.photo);
    return '<div class="media vide">' + (img ? '<img src="' + esc(img) + '" alt="">' : "") + '<span class="play"><i></i>Vidéo à venir</span></div>';
  }

  // ---------- Apparence (rubrique « Apparence » du formulaire) ----------
  // Valeurs par défaut = rendu d'origine. Seuls les réglages modifiés sont appliqués.
  var DEFAUT = { couleur_fond: "#06191b", couleur_accent: "#ee6a1f", couleur_petrole: "#0b666c", couleur_texte: "#f2f6f5",
    police_titres: "Barlow Condensed", police_texte: "Barlow", taille_titres: "normale", vitesse: "normale",
    animation_sections: "glisse", transition_diaporama: "fondu", zoom_photos: true };
  var POLICES_TITRES = { "Barlow Condensed": "wght@600;800", "Oswald": "wght@500;700", "Bebas Neue": "", "Anton": "", "Archivo Black": "",
    "Montserrat": "wght@600;800", "Teko": "wght@500;700", "Big Shoulders Display": "wght@600;800" };
  var POLICES_TEXTE = { "Barlow": "wght@400;500;600", "Inter": "wght@400;500;600", "Montserrat": "wght@400;500;600", "Poppins": "wght@400;500;600",
    "Roboto": "wght@400;500;700", "Open Sans": "wght@400;500;600", "Lato": "wght@400;700" };
  var TAILLES = { petite: 0.85, normale: 1, grande: 1.15, "tres-grande": 1.3 };
  var VITESSES = { lente: 1.6, normale: 1, rapide: 0.6 };

  function hex(v) {
    var m = String(v || "").trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return "";
    var h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
    return "#" + h.toLowerCase();
  }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, p) { // p = part de b (0 à 1)
    var x = rgb(a), y = rgb(b);
    return "#" + x.map(function (v, i) { return ("0" + Math.round(v + (y[i] - v) * p).toString(16)).slice(-2); }).join("");
  }
  function rgba(h, o) { return "rgba(" + rgb(h).join(",") + "," + o + ")"; }

  function appliquerApparence(a) {
    a = a || {};
    var root = document.documentElement, css = [], vars = [];
    var val = function (k) { return a[k] == null || a[k] === "" ? DEFAUT[k] : a[k]; };
    var coul = function (k) { return hex(a[k]) || DEFAUT[k]; };
    var fond = coul("couleur_fond"), acc = coul("couleur_accent"), pet = coul("couleur_petrole"), txt = coul("couleur_texte");

    if (fond !== DEFAUT.couleur_fond || txt !== DEFAUT.couleur_texte) {
      vars.push("--fond:" + fond, "--encre:" + fond, "--blanc:" + txt, "--gris:" + mix(txt, fond, 0.3),
        "--fond-2:" + mix(fond, txt, 0.04), "--fond-3:" + mix(fond, txt, 0.09), "--trait:" + mix(fond, txt, 0.2));
      css.push(".site-header{background:" + rgba(fond, 0.94) + "}",
        ".stage-shade{background:linear-gradient(180deg," + rgba(fond, 0.55) + " 0%," + rgba(fond, 0) + " 30%," + rgba(fond, 0) + " 55%," + rgba(fond, 0.85) + " 100%)}",
        ".hero::after{background:linear-gradient(90deg," + rgba(fond, 0.15) + " 0%," + rgba(fond, 0.55) + " 55%," + rgba(fond, 0.85) + " 100%)}",
        ".site-footer{background:" + mix(fond, "#000000", 0.3) + "}");
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", fond);
    }
    if (acc !== DEFAUT.couleur_accent) {
      vars.push("--accent:" + acc);
      css.push(".hero-card{background:" + rgba(acc, 0.96) + "}",
        ".stage-outline text{filter:drop-shadow(0 0 10px " + rgba(acc, 0.65) + ")}",
        ".btn.pill{box-shadow:0 0 0 0 " + rgba(acc, 0.6) + "}",
        "@keyframes pulse{0%{box-shadow:0 0 0 0 " + rgba(acc, 0.55) + "}70%{box-shadow:0 0 0 14px " + rgba(acc, 0) + "}100%{box-shadow:0 0 0 0 " + rgba(acc, 0) + "}}");
    }
    if (pet !== DEFAUT.couleur_petrole) vars.push("--petrole:" + pet);

    var pt = val("police_titres"), pb = val("police_texte");
    if (!(pt in POLICES_TITRES)) pt = DEFAUT.police_titres;
    if (!(pb in POLICES_TEXTE)) pb = DEFAUT.police_texte;
    if (pt !== DEFAUT.police_titres || pb !== DEFAUT.police_texte) {
      var fam = function (n, w) { return "family=" + n.replace(/ /g, "+") + (w ? ":" + w : ""); };
      var link = document.querySelector('link[href*="fonts.googleapis.com/css2"]');
      if (link) link.setAttribute("href", "https://fonts.googleapis.com/css2?" + fam(pt, POLICES_TITRES[pt]) + (pb !== pt ? "&" + fam(pb, POLICES_TEXTE[pb]) : "") + "&display=swap");
      vars.push('--display:"' + pt + '","Arial Narrow",Arial,sans-serif', '--body:"' + pb + '",system-ui,-apple-system,"Segoe UI",sans-serif');
      if (!POLICES_TITRES[pt]) css.push("h1,h2,h3,h4,.btn,.stage svg text{font-synthesis:none}"); // polices à une seule graisse : pas de faux gras
    }
    var tl = TAILLES[val("taille_titres")];
    if (tl && tl !== 1) vars.push("--titres:" + tl);
    var vt = VITESSES[val("vitesse")];
    if (vt && vt !== 1) vars.push("--vitesse:" + vt);

    if (vars.length) css.unshift(":root{" + vars.join(";") + "}");
    var st = document.getElementById("apparence");
    if (css.length) {
      if (!st) { st = document.createElement("style"); st.id = "apparence"; document.head.appendChild(st); }
      st.textContent = css.join("\n");
    } else if (st) { st.parentNode.removeChild(st); }

    var sec = val("animation_sections"), dia = val("transition_diaporama");
    if (sec !== DEFAUT.animation_sections) root.setAttribute("data-sections", sec); else root.removeAttribute("data-sections");
    if (dia !== DEFAUT.transition_diaporama) root.setAttribute("data-diapo", dia); else root.removeAttribute("data-diapo");
    if (a.zoom_photos === false) root.setAttribute("data-zoom-photos", "non"); else root.removeAttribute("data-zoom-photos");
    window.__sections = sec;
  }

  // Le grand nom de l'accueil reste dans le cadre, quelle que soit la police
  function ajusterNom() {
    if (!document.fonts || /jsdom/i.test(navigator.userAgent)) return;
    document.fonts.ready.then(function () {
      document.querySelectorAll(".stage svg text").forEach(function (el) {
        el.removeAttribute("textLength"); el.removeAttribute("lengthAdjust");
        try { if (el.getComputedTextLength() > 960) { el.setAttribute("textLength", "960"); el.setAttribute("lengthAdjust", "spacingAndGlyphs"); } } catch (e) {}
      });
    });
  }

  function render(c) {
    appliquerApparence(window.__apercu || c.apparence); // __apercu : réglages essayés dans atelier.html
    document.querySelectorAll("[data-nom]").forEach(function (el) { el.textContent = c.nom || "Simply"; });
    setHtml("accroche", t(c.accroche));
    setHtml("slogan", t(c.slogan));
    setHtml("intro", t(c.intro));
    renderStage(c);

    var stats = c.chiffres_box || [];
    setHtml("stats", stats.map(function (m) { return '<div class="stat"><strong>' + t(m.valeur) + "</strong><span>" + t(m.legende) + "</span></div>"; }).join(""));
    $("stats").hidden = stats.length === 0;

    var vids = c.videos || [];
    $("videos").hidden = vids.length === 0;
    setHtml("videos-note", t(c.videos_note));
    setHtml("liste-videos", vids.map(function (v) {
      return '<div class="clip">' + media(v, v.titre) + "<h3>" + t(v.titre) + "</h3>" + (v.legende ? "<p>" + t(v.legende) + "</p>" : "") + "</div>";
    }).join(""));

    var evts = c.evenements || [];
    $("evenements").hidden = evts.length === 0;
    setHtml("liste-evenements", evts.map(function (e) {
      var m = (e.youtube || e.fichier_video) ? media(e, e.titre)
        : (safeUrl(e.photo) ? '<div class="media"><img src="' + esc(safeUrl(e.photo)) + '" alt="' + esc(e.titre) + '" loading="lazy"></div>' : '<div class="media vide">Photo ou vidéo à venir</div>');
      var lien = safeUrl(e.lien);
      return '<article class="plate event">' + m + '<div class="corps"><time>' + t(e.date) + "</time><h3>" + t(e.titre) + "</h3><p>" + t(e.texte) + "</p>" +
        (lien ? '<a class="lien" href="' + esc(lien) + '" target="_blank" rel="noopener">En savoir plus</a>' : "") + "</div></article>";
    }).join(""));

    var gal = (c.galerie || []).filter(function (g) { return safeUrl(g.photo); });
    $("galerie").hidden = gal.length === 0;
    setHtml("liste-galerie", gal.map(function (g) {
      return '<figure><img src="' + esc(safeUrl(g.photo)) + '" alt="' + esc(g.legende || "Photo de la box") + '" loading="lazy">' + (g.legende ? "<figcaption>" + t(g.legende) + "</figcaption>" : "") + "</figure>";
    }).join(""));

    var avis = c.avis || [];
    $("avis").hidden = avis.length === 0;
    var la = safeUrl(c.lien_avis_google);
    $("lien-avis").hidden = !la; if (la) $("lien-avis").href = la;
    setHtml("liste-avis", avis.map(function (a) {
      var n = Math.max(0, Math.min(5, parseInt(a.note, 10) || 5));
      return '<figure class="plate review"><span class="etoiles" aria-label="' + n + ' étoiles sur 5">' + "★★★★★".slice(0, n) + "</span><blockquote>« " + t(a.texte) + " »</blockquote><cite>" + t(a.nom) + "</cite></figure>";
    }).join(""));

    var disc = c.disciplines || [];
    var phares = disc.filter(function (d) { return d.principale; });
    var autres = disc.filter(function (d) { return !d.principale; });

    setHtml("duo", phares.map(function (d, i) {
      return '<article class="plate' + (i === 0 ? " jaune" : "") + '"><span class="tag">' + t(d.categorie) + "</span><h3>" + t(d.nom) +
        "</h3><p>" + t(d.description) + '</p><p><a href="#' + esc(slug(d.nom)) + '">En savoir plus</a></p></article>';
    }).join(""));

    // Une section photo + texte par discipline phare, en alternance
    setHtml("features", phares.map(function (d, i) {
      var photo = safeUrl(d.photo)
        ? '<img class="photo feature-photo" src="' + esc(safeUrl(d.photo)) + '" alt="' + esc(d.nom) + ' chez Simply">'
        : '<div class="photo feature-photo placeholder">Photo ' + esc(d.nom) + "</div>";
      var steps = (d.points || []).length
        ? '<ol class="steps">' + d.points.map(function (p) { return "<li><h4>" + t(p.titre) + "</h4><p>" + t(p.texte) + "</p></li>"; }).join("") + "</ol>"
        : "";
      var nums = (d.chiffres || []).length
        ? '<div class="metrics">' + d.chiffres.map(function (m) { return '<div class="metric"><strong>' + t(m.valeur) + "</strong><span>" + t(m.legende) + "</span></div>"; }).join("") + "</div>"
        : "";
      return '<section id="' + esc(slug(d.nom)) + '"' + (i % 2 ? ' class="alt"' : "") + '><div class="wrap feature' + (i % 2 ? " inverse" : "") + '">' + photo +
        '<div class="feature-text"><p class="eyebrow">' + t(d.nom) + "</p><h2>" + t(d.titre || d.nom) + '</h2><p class="lead">' + t(d.description) + "</p>" +
        nums + steps + '<div class="btns"><a class="btn" href="#planning">Voir le planning ' + esc(d.nom) + "</a></div></div></div></section>";
    }).join(""));

    setHtml("disc-more", autres.map(function (d) {
      return '<article class="plate"><span class="tag">' + t(d.categorie) + "</span><h4>" + t(d.nom) + "</h4><p>" + t(d.description) + "</p></article>";
    }).join(""));
    $("autres-cours").hidden = autres.length === 0;

    setHtml("week", (c.planning || []).map(function (d) {
      return '<div class="day"><h3>' + t(d.jour) + "</h3><ul>" + (d.cours || []).map(function (k) {
        return "<li><time>" + t(k.heure) + "</time><span>" + t(k.cours) + "</span></li>";
      }).join("") + "</ul></div>";
    }).join(""));
    setHtml("planning-note", t(c.planning_note));

    setPhoto("photo-niveaux", c.photo_niveaux);
    setHtml("niveaux", (c.niveaux || []).map(function (n) {
      return '<div class="level"><h3>' + t(n.nom) + "</h3><p>" + t(n.description) + "</p></div>";
    }).join(""));

    setPhoto("photo-equipe", c.photo_equipe);
    setHtml("texte-equipe", t(c.texte_equipe));
    var coachs = c.coachs || [];
    setHtml("coachs", coachs.map(function (k) {
      var img = safeUrl(k.photo)
        ? '<img class="ph" src="' + esc(safeUrl(k.photo)) + '" alt="' + esc(k.prenom) + '">'
        : '<div class="ph placeholder">Photo</div>';
      return '<div class="coach">' + img + "<div><h4>" + t(k.prenom) + "</h4><p>" + t(k.specialite) + "</p></div></div>";
    }).join(""));

    setHtml("prix", (c.tarifs || []).map(function (p) {
      return '<div class="plate price' + (p.mis_en_avant ? " jaune" : "") + '">' +
        (p.mis_en_avant ? '<span class="badge">Le plus choisi</span>' : "") +
        "<h3>" + t(p.formule) + '</h3><div class="amount">' + t(p.prix) + "</div><p>" + t(p.detail) + "</p></div>";
    }).join(""));
    setHtml("tarifs-note", t(c.tarifs_note));

    var produits = c.boutique || [];
    $("boutique").hidden = produits.length === 0;
    setHtml("boutique-note", t(c.boutique_note));
    setHtml("produits", produits.map(function (p) {
      var img = safeUrl(p.photo)
        ? '<img class="ph" src="' + esc(safeUrl(p.photo)) + '" alt="' + esc(p.nom) + '">'
        : '<div class="ph placeholder">Photo du produit</div>';
      var lien = safeUrl(p.lien_achat);
      var action = lien
        ? '<a class="btn" href="' + esc(lien) + '" target="_blank" rel="noopener">Commander</a>'
        : '<span class="dispo">Disponible à l\'accueil</span>';
      return '<article class="product plate">' + img + '<span class="tag">' + t(p.categorie) + "</span><h3>" + t(p.nom) +
        "</h3><p>" + t(p.description) + '</p><div class="product-foot"><span class="amount">' + t(p.prix) + "</span>" + action + "</div></article>";
    }).join(""));

    setHtml("faq", (c.faq || []).map(function (q) {
      return "<details><summary>" + t(q.question) + "</summary><p>" + t(q.reponse) + "</p></details>";
    }).join(""));

    setHtml("texte-bienvenue", t(c.texte_bienvenue));
    setHtml("cta-sub", t(c.texte_reservation));
    $("resa-web").href = safeUrl(c.lien_resawod) || "#";
    $("app-ios").href = safeUrl(c.lien_app_iphone) || "#";
    $("app-android").href = safeUrl(c.lien_app_android) || "#";
    setPhoto("photo-bienvenue", c.photo_bienvenue);
    setHtml("adresse", t(c.adresse));
    var iti = safeUrl(c.lien_itineraire);
    $("itineraire").hidden = !iti;
    if (iti) $("itineraire").href = iti;
    setHtml("horaires", (c.horaires || []).map(function (h) {
      return '<div class="row"><span>' + t(h.jours) + "</span><span>" + t(h.heures) + "</span></div>";
    }).join(""));
    var contact = [];
    if (c.telephone) contact.push("<p>Tél : " + t(c.telephone) + "</p>");
    if (c.email) contact.push("<p>E-mail : " + t(c.email) + "</p>");
    if (safeUrl(c.instagram)) contact.push('<p><a href="' + esc(safeUrl(c.instagram)) + '" target="_blank" rel="noopener">Instagram</a></p>');
    if (safeUrl(c.facebook)) contact.push('<p><a href="' + esc(safeUrl(c.facebook)) + '" target="_blank" rel="noopener">Facebook</a></p>');
    setHtml("contact", contact.join(""));
    setHtml("annee", String(new Date().getFullYear()));

    var seq = disc.map(function (d) { return "<span>" + esc(d.nom) + "</span><b>✦</b>"; }).join("");
    setHtml("marquee", seq + seq + seq + seq);

    animer();
  }

  // ---------- Scène d'accueil : diaporama vidéo/photo + grand nom découpé ----------
  function renderStage(c) {
    var slides = (c.accueil_diapos || []).filter(function (d) { return safeUrl(d.video) || safeUrl(d.photo); });
    if (!slides.length && safeUrl(c.photo_accueil)) slides = [{ photo: c.photo_accueil, video: c.video_accueil }];
    var court = String(c.nom_court || (c.nom || "Simply").split(" ")[0]).toUpperCase();
    document.querySelectorAll("[data-nom-court]").forEach(function (el) { el.textContent = court; });
    setHtml("stage-media", slides.map(function (d, i) {
      var v = safeUrl(d.video), ph = safeUrl(d.photo);
      var m = v
        ? '<video src="' + esc(v) + '" muted loop playsinline preload="' + (i ? "none" : "auto") + '"' + (ph ? ' poster="' + esc(ph) + '"' : "") + "></video>"
        : '<img src="' + esc(ph) + '" alt="' + esc(d.titre || "Simply Athletic") + '"' + (i ? ' loading="lazy"' : "") + ">";
      return '<div class="slide' + (i === 0 ? " on" : "") + '">' + m + "</div>";
    }).join(""));
    var cap = function (d) {
      return d ? (d.surtitre ? '<p class="eyebrow">' + t(d.surtitre) + "</p>" : "") + (d.titre ? "<h2>" + t(d.titre) + "</h2>" : "") + (d.texte ? "<p>" + t(d.texte) + "</p>" : "") : "";
    };
    setHtml("stage-cap", cap(slides[0]));
    ajusterNom();
    window.__derniereScene = [slides, cap];
    lancerScene(slides, cap);
  }

  function lancerScene(slides, cap) {
    var stage = $("stage");
    if (!stage || /jsdom/i.test(navigator.userAgent)) return; // pas d'animation pendant la préparation pour Google
    if (window.__scene) { window.__scene.forEach(clearTimeout); }
    window.__scene = [];
    var later = function (fn, ms) { window.__scene.push(setTimeout(fn, ms)); };
    var items = stage.querySelectorAll(".stage-media .slide");
    var play = function (i) {
      items.forEach(function (el, k) {
        var etait = el.classList.contains("on");
        if (k === i && !etait) { el.classList.remove("sort"); void el.offsetWidth; } // repart du bon côté (glissement)
        el.classList.toggle("sort", etait && k !== i);
        el.classList.toggle("on", k === i);
        var v = el.querySelector("video");
        if (v) { if (k === i) { v.currentTime = 0; v.play().catch(function () {}); } else { v.pause(); } }
      });
    };
    var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calme) { stage.classList.remove("intro"); stage.classList.add("full"); play(0); return; }
    // 1. écran sombre, le nom se dessine en orange  2. la vidéo apparaît dans les lettres  3. plein écran + légende  4. diapo suivante
    stage.classList.add("intro"); stage.classList.remove("full");
    play(0);
    later(function () { stage.classList.remove("intro"); }, 1900);
    var cycle = function (i) {
      later(function () { stage.classList.add("full"); }, 4200);
      later(function () {
        if (items.length < 2) return; // une seule image : on reste en plein écran
        var n = (i + 1) % items.length;
        stage.classList.remove("full");
        play(n);
        setHtml("stage-cap", cap(slides[n]));
        window.__scene.push(setTimeout(function () { cycle(n); }, 0));
      }, 10500);
    };
    cycle(0);
  }

  function slug(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  // Apparition douce des blocs au défilement (le contenu reste toujours visible)
  function animer() {
    if (window.__sections === "aucune") return;
    if (!("IntersectionObserver" in window) || !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var els = document.querySelectorAll(".section-head, .plate, .feature-photo, .metric, .steps li, .level, .day, .team .photo, .stat, .clip");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el, i) {
      if (el.classList.contains("in") || el.classList.contains("reveal")) return;
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      io.observe(el);
    });
  }

  // Boutons de la galerie
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#gal-prev, #gal-next");
    if (!b) return;
    var g = $("liste-galerie"); if (!g) return;
    g.scrollBy({ left: (b.id === "gal-next" ? 1 : -1) * g.clientWidth * 0.8, behavior: "smooth" });
  });

  // Pour la page atelier.html (aperçu instantané des réglages d'apparence)
  window.SIMPLY = {
    apparence: function (a) { window.__apercu = a; appliquerApparence(a); ajusterNom(); },
    rejouer: function () {
      document.querySelectorAll(".reveal").forEach(function (el) { el.classList.remove("reveal", "in"); el.style.transitionDelay = ""; });
      window.scrollTo({ top: 0, behavior: "instant" });
      animer();
      if (window.__derniereScene) lancerScene(window.__derniereScene[0], window.__derniereScene[1]);
    }
  };

  if (window.SIMPLY_CONTENU) { render(window.SIMPLY_CONTENU); return; }
  var lire = function (f) { return fetch(f, { cache: "no-cache" }).then(function (r) { return r.json(); }); };
  Promise.all([lire("contenu.json"), lire("apparence.json").catch(function () { return {}; })])
    .then(function (r) { r[0].apparence = r[1]; render(r[0]); })
    .catch(function (e) { console.error("Impossible de lire contenu.json", e); });
})();
