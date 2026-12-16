import { catalog } from "@/lib/teams";
import { getArticles } from "@/lib/articles";

// Plan du site pour Google (classements, équipes, matchs, articles)
export const revalidate = 3600;
export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://sport-instant.vercel.app";
  const { comps, teams, matches } = await catalog();
  return [
    { url: base, changeFrequency: "always", priority: 1 },
    { url: `${base}/competitions`, changeFrequency: "daily", priority: 0.9 },
    ...[...comps.keys()].map(s => ({ url: `${base}/competition/${s}`, changeFrequency: "daily", priority: 0.8 })),
    ...[...teams.keys()].map(s => ({ url: `${base}/equipe/${s}`, changeFrequency: "daily", priority: 0.6 })),
    ...matches.map(m => ({ url: `${base}/avant-match/${m.id}`, changeFrequency: "hourly", priority: 0.7 })),
    ...getArticles().map(a => ({ url: `${base}/articles/${a.slug}`, lastModified: a.updated || a.date || undefined, changeFrequency: a.auto ? "daily" : "weekly", priority: 0.6 })),
  ];
}
