import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

// Les articles sont de simples fichiers texte (Markdown) dans content/articles.
// Les articles automatiques (scripts/auto-articles.mjs) ont en plus « updated » : date de la dernière mise à jour.
const DIR = path.join(process.cwd(), "content/articles");

const meta = data => ({ ...data, date: String(data.date || ""), updated: data.updated ? String(data.updated) : "" });

export function getArticles() {
  return fs.readdirSync(DIR).filter(f => f.endsWith(".md")).map(f => {
    const { data } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
    return { slug: f.replace(/\.md$/, ""), ...meta(data) };
  }).sort((a, b) => (b.updated || b.date).localeCompare(a.updated || a.date));
}

export function getArticle(slug) {
  const file = path.join(DIR, `${slug}.md`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const words = content.split(/\s+/).filter(Boolean).length;
  return { slug, ...meta(data), html: marked.parse(content), minutes: Math.max(1, Math.round(words / 230)) };
}

// « 2026-12-16T18:00 » → « 16/12/2026 à 18h00 » ; « 2026-12-16 » → « 16/12/2026 »
export function frDate(s) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (!m) return String(s || "");
  return `${m[3]}/${m[2]}/${m[1]}${m[4] ? ` à ${m[4]}h${m[5]}` : ""}`;
}
