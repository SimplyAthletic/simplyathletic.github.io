// Pré-remplit index.html avec contenu.json pour que Google lise tout le texte.
// Lancé automatiquement par GitHub à chaque modification. Usage : node outils/prerender.mjs <dossier_sortie> <url_du_site>
import { JSDOM } from "jsdom";
import fs from "node:fs";
import path from "node:path";

const out = process.argv[2] || "_site";
const base = (process.argv[3] || "").replace(/\/?$/, "/");
const c = JSON.parse(fs.readFileSync("contenu.json", "utf8"));
if (fs.existsSync("apparence.json")) c.apparence = JSON.parse(fs.readFileSync("apparence.json", "utf8"));
const html = fs.readFileSync("index.html", "utf8");

const dom = new JSDOM(html, { runScripts: "outside-only" });
const w = dom.window;
w.SIMPLY_CONTENU = c;
w.eval(fs.readFileSync("app.js", "utf8"));
delete w.SIMPLY_CONTENU;
const d = w.document;

const nom = c.nom || "Simply";
const desc = `${nom}, box de CrossFit et HYROX à Jarry, Baie-Mahault (Guadeloupe). Yoga, mobilité, renfo gym et Tabata. Cours coachés pour tous les niveaux, réservation sur RESAWOD.`;
const setMeta = (sel, attr, val) => { const m = d.querySelector(sel); if (m) m.setAttribute(attr, val); };
setMeta('meta[name="description"]', "content", desc);
const titre = `${nom} · CrossFit & HYROX à Jarry, Baie-Mahault (Guadeloupe)`;
d.title = titre;
setMeta('meta[property="og:title"]', "content", titre);
const head = d.head;
const add = (tag, attrs) => { const el = d.createElement(tag); for (const k in attrs) el.setAttribute(k, attrs[k]); head.appendChild(el); return el; };
if (base !== "/") {
  add("link", { rel: "canonical", href: base });
  add("meta", { property: "og:url", content: base });
  if (c.photo_accueil) add("meta", { property: "og:image", content: base + c.photo_accueil.replace(/^\//, "") });
}
add("meta", { property: "og:type", content: "website" });
add("meta", { property: "og:locale", content: "fr_FR" });
add("meta", { property: "og:site_name", content: nom });
add("meta", { name: "twitter:card", content: "summary_large_image" });
// Code de vérification Google Search Console (champ du formulaire) : on accepte le code seul ou la balise entière.
const gv = String(c.google_verification || "").trim();
const gvCode = (gv.match(/content=["']([^"']+)["']/) || [null, gv])[1].trim();
if (gvCode && !/compl|confirm/i.test(gvCode)) add("meta", { name: "google-site-verification", content: gvCode });

const ld = {
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  name: nom,
  alternateName: "Simply",
  description: desc,
  url: base !== "/" ? base : undefined,
  telephone: /compl|confirm/i.test(c.telephone || "") || !c.telephone ? undefined : "+590 " + c.telephone.replace(/\D/g, "").replace(/^0/, "").replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4"),
  logo: base !== "/" ? base + "images/logo.png" : undefined,
  areaServed: "Guadeloupe",
  address: { "@type": "PostalAddress", streetAddress: "Village de Jarry", postalCode: "97122", addressLocality: "Baie-Mahault", addressRegion: "Guadeloupe", addressCountry: "FR" },
  sameAs: [c.instagram, c.facebook, "https://social.resawod.com/fr/box/simply-athletic/info"].filter(Boolean),
  image: c.photo_accueil && base !== "/" ? base + c.photo_accueil.replace(/^\//, "") : undefined,
};
const s = d.createElement("script");
s.type = "application/ld+json";
s.textContent = JSON.stringify(ld);
head.appendChild(s);

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), dom.serialize());
for (const f of ["style.css", "app.js", "contenu.json", "apparence.json", "atelier.html"].filter((f) => fs.existsSync(f))) fs.copyFileSync(f, path.join(out, f));
if (fs.existsSync("images")) fs.cpSync("images", path.join(out, "images"), { recursive: true });
if (base !== "/") {
  fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
  fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n`);
}
console.log("Site prêt dans", out);
