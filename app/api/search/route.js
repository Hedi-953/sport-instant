import { searchIndex } from "@/lib/teams";
import { norm } from "@/lib/slug";

export const dynamic = "force-dynamic";

// Recherche d'une équipe, d'un joueur ou d'une compétition
export async function GET(req) {
  const q = norm(new URL(req.url).searchParams.get("q") || "").trim();
  if (q.length < 2) return Response.json({ results: [] });
  const all = await searchIndex();
  const results = all
    .filter(i => norm(i.n).includes(q))
    .sort((a, b) => norm(a.n).indexOf(q) - norm(b.n).indexOf(q) || a.n.length - b.n.length)
    .slice(0, 10);
  return Response.json({ results });
}
