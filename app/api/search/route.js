import { search } from "@/lib/teams";
import { getMatches } from "@/lib/data";

export const dynamic = "force-dynamic";

// Recherche d'une équipe, d'un joueur, d'une compétition ou d'un article
export async function GET(req) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 50);
  if (q.length < 2) return Response.json({ results: [] });
  const results = await search(q);
  let covered = [];
  if (!results.length) ({ covered } = await getMatches());
  return Response.json({ results, covered });
}
