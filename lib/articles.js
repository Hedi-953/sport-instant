import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

// Les articles sont de simples fichiers texte (Markdown) dans content/articles.
const DIR = path.join(process.cwd(), "content/articles");

export function getArticles() {
  return fs.readdirSync(DIR).filter(f => f.endsWith(".md")).map(f => {
    const { data } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
    return { slug: f.replace(/\.md$/, ""), ...data, date: String(data.date || "") };
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export function getArticle(slug) {
  const file = path.join(DIR, `${slug}.md`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { slug, ...data, date: String(data.date || ""), html: marked.parse(content) };
}
