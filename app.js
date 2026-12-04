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

  function render(c) {
    document.querySelectorAll("[data-nom]").forEach(function (el) { el.textContent = c.nom || "Simply"; });
    setHtml("accroche", t(c.accroche));
    setHtml("slogan", t(c.slogan));
    setHtml("intro", t(c.intro));
    setPhoto("photo-accueil", c.photo_accueil);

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

  function slug(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  // Apparition douce des blocs au défilement (le contenu reste toujours visible)
  function animer() {
    if (!("IntersectionObserver" in window) || !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var els = document.querySelectorAll(".section-head, .plate, .feature-photo, .metric, .steps li, .level, .day, .team .photo");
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

  if (window.SIMPLY_CONTENU) { render(window.SIMPLY_CONTENU); return; }
  fetch("contenu.json", { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(render)
    .catch(function (e) { console.error("Impossible de lire contenu.json", e); });
})();
