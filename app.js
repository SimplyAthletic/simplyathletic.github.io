// Affiche le site à partir de contenu.json. Pour modifier les textes, on ne touche qu'à contenu.json.
(function () {
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  // Surligne en jaune tout ce qui reste « À compléter » / « À confirmer »
  var t = function (s) {
    var h = esc(s);
    return /À compléter|À confirmer|A compléter/i.test(String(s)) ? '<mark class="todo">' + h + "</mark>" : h;
  };
  var safeUrl = function (u) {
    u = String(u || "").trim();
    return /^(https?:|mailto:|tel:|#|\/|images\/)/i.test(u) || /^[\w\-./]+$/.test(u) ? u : "";
  };
  var $ = function (id) { return document.getElementById(id); };

  function render(c) {
    $("resa-web").href = safeUrl(c.lien_resawod) || "#";
    $("app-ios").href = safeUrl(c.lien_app_iphone) || "#";
    $("app-android").href = safeUrl(c.lien_app_android) || "#";
    if (c.texte_reservation) $("cta-sub").innerHTML = t(c.texte_reservation);
    document.querySelectorAll("[data-nom]").forEach(function (el) { el.textContent = c.nom || "Simply"; });

    $("accroche").innerHTML = t(c.accroche);
    $("slogan").innerHTML = t(c.slogan);
    $("intro").innerHTML = t(c.intro);
    var ph = $("photo-accueil");
    if (c.photo_accueil) {
      ph.outerHTML = '<img id="photo-accueil" class="hero-photo" src="' + esc(safeUrl(c.photo_accueil)) + '" alt="La box ' + esc(c.nom) + '">';
    }

    var disc = c.disciplines || [];
    $("disc-main").innerHTML = disc.filter(function (d) { return d.principale; }).map(function (d) {
      return '<article class="plate big"><span class="tag">' + t(d.categorie) + "</span><h3>" + t(d.nom) + "</h3><p>" + t(d.description) + "</p></article>";
    }).join("");
    $("disc-more").innerHTML = disc.filter(function (d) { return !d.principale; }).map(function (d) {
      return '<article class="plate"><span class="tag">' + t(d.categorie) + "</span><h3>" + t(d.nom) + "</h3><p>" + t(d.description) + "</p></article>";
    }).join("");

    $("niveaux").innerHTML = (c.niveaux || []).map(function (n) {
      return '<div class="level"><h3>' + t(n.nom) + "</h3><p>" + t(n.description) + "</p></div>";
    }).join("");

    $("week").innerHTML = (c.planning || []).map(function (d) {
      return '<div class="day"><h3>' + t(d.jour) + "</h3><ul>" + (d.cours || []).map(function (k) {
        return "<li><time>" + t(k.heure) + "</time><span>" + t(k.cours) + "</span></li>";
      }).join("") + "</ul></div>";
    }).join("");
    $("planning-note").innerHTML = t(c.planning_note);

    $("prix").innerHTML = (c.tarifs || []).map(function (p) {
      return '<div class="plate price' + (p.mis_en_avant ? " featured" : "") + '">' +
        (p.mis_en_avant ? '<span class="badge">Le plus choisi</span>' : "") +
        "<h3>" + t(p.formule) + '</h3><div class="amount">' + t(p.prix) + "</div><p>" + t(p.detail) + "</p></div>";
    }).join("");
    $("tarifs-note").innerHTML = t(c.tarifs_note);

    var coachs = c.coachs || [];
    $("coachs-section").hidden = coachs.length === 0;
    $("coachs").innerHTML = coachs.map(function (k) {
      var img = k.photo
        ? '<img class="ph" src="' + esc(safeUrl(k.photo)) + '" alt="' + esc(k.prenom) + '">'
        : '<div class="ph placeholder">Photo à ajouter</div>';
      return '<div class="coach">' + img + "<h3>" + t(k.prenom) + "</h3><p>" + t(k.specialite) + "</p></div>";
    }).join("");

    $("faq").innerHTML = (c.faq || []).map(function (q) {
      return "<details><summary>" + t(q.question) + "</summary><p>" + t(q.reponse) + "</p></details>";
    }).join("");

    $("adresse").innerHTML = t(c.adresse);
    var iti = safeUrl(c.lien_itineraire);
    $("itineraire").hidden = !iti;
    if (iti) $("itineraire").href = iti;
    $("horaires").innerHTML = (c.horaires || []).map(function (h) {
      return '<div class="row"><span>' + t(h.jours) + "</span><span>" + t(h.heures) + "</span></div>";
    }).join("");
    var contact = [];
    if (c.telephone) contact.push("<p>Tél : " + t(c.telephone) + "</p>");
    if (c.email) contact.push("<p>E-mail : " + t(c.email) + "</p>");
    if (safeUrl(c.instagram)) contact.push('<p><a href="' + esc(safeUrl(c.instagram)) + '" target="_blank" rel="noopener">Instagram</a></p>');
    if (safeUrl(c.facebook)) contact.push('<p><a href="' + esc(safeUrl(c.facebook)) + '" target="_blank" rel="noopener">Facebook</a></p>');
    if (!c.instagram && !c.facebook) contact.push('<p><mark class="todo">Réseaux sociaux : À compléter</mark></p>');
    $("contact").innerHTML = contact.join("");
    $("annee").textContent = new Date().getFullYear();

    // Bandeau défilant des disciplines
    var noms = disc.map(function (d) { return esc(d.nom); });
    var seq = noms.map(function (n) { return "<span>" + n + "</span><b>✦</b>"; }).join("");
    $("marquee").innerHTML = seq + seq + seq + seq;

    // Boutique
    var produits = c.boutique || [];
    $("boutique").hidden = produits.length === 0;
    $("boutique-note").innerHTML = t(c.boutique_note);
    $("produits").innerHTML = produits.map(function (p) {
      var img = p.photo
        ? '<img class="ph" src="' + esc(safeUrl(p.photo)) + '" alt="' + esc(p.nom) + '">'
        : '<div class="ph placeholder">Photo du produit</div>';
      var lien = safeUrl(p.lien_achat);
      var action = lien
        ? '<a class="btn" href="' + esc(lien) + '" target="_blank" rel="noopener">Commander</a>'
        : '<span class="dispo">Disponible à l\'accueil</span>';
      return '<article class="product plate">' + img + '<span class="tag">' + t(p.categorie) + "</span><h3>" + t(p.nom) +
        '</h3><p>' + t(p.description) + '</p><div class="product-foot"><span class="amount">' + t(p.prix) + "</span>" + action + "</div></article>";
    }).join("");

    animer();
  }

  // Apparition douce des blocs au défilement (le contenu reste toujours visible)
  function animer() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var els = document.querySelectorAll(".section-head, .plate, .level, .day, .coach, .faq, .infos > div");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // déjà à l'écran : rien à animer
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
