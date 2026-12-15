import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

// Remplis ces informations : tant qu'un champ est vide, il apparaît surligné « À compléter » sur le site.
export const LEGAL = {
  site: "Sport Instant",
  editeur_nom: "",            // ex. Prénom Nom
  editeur_statut: "",         // ex. Entrepreneur individuel (micro-entreprise)
  editeur_adresse: "",        // adresse postale complète
  siret: "",                  // 14 chiffres, donné par l'Urssaf
  email: "",                  // adresse de contact
  telephone: "",
  directeur_publication: "",  // en général toi-même
  region_supabase: "",        // ex. Francfort (eu-central-1), à choisir à la création du projet
  fournisseur_donnees: "",    // ex. Sportmonks
  date_maj: "",               // ex. 16 décembre 2026
};

const LABELS = {
  editeur_nom: "ton nom et prénom", editeur_statut: "ton statut", editeur_adresse: "ton adresse",
  siret: "ton numéro SIRET", email: "ton e-mail de contact", telephone: "ton téléphone",
  directeur_publication: "le nom du directeur de la publication", region_supabase: "la région Supabase",
  fournisseur_donnees: "le nom du fournisseur de données", date_maj: "la date de mise à jour",
};

const DIR = path.join(process.cwd(), "content/legal");

export function fill(md) {
  return md.replace(/\{\{(\w+)\}\}/g, (_, k) => LEGAL[k] || `<mark class="blank">À compléter : ${LABELS[k] || k}</mark>`);
}

export function getLegalPages() {
  return fs.readdirSync(DIR).filter(f => f.endsWith(".md")).map(f => {
    const { data } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
    return { slug: f.replace(/\.md$/, ""), title: data.title, order: data.order || 9 };
  }).sort((a, b) => a.order - b.order);
}

export function getLegal(slug) {
  const file = path.join(DIR, `${slug}.md`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { slug, title: data.title, html: marked.parse(fill(content)) };
}
