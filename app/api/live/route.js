import { getMatches } from "@/lib/data";

// Scores à jour, demandés par la page d'accueil toutes les 30 secondes pendant les matchs
export const dynamic = "force-dynamic";

export async function GET() {
  const { matches } = await getMatches();
  return Response.json({ matches, at: Date.now() }, { headers: { "Cache-Control": "no-store" } });
}
