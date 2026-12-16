import { getMatch } from "@/lib/data";

// Un match à jour (score et cotes), demandé toutes les 30 s par sa page
export const dynamic = "force-dynamic";

export async function GET(_req, { params }) {
  const { id } = await params;
  const { match } = await getMatch(id);
  if (!match) return Response.json({ error: "Match introuvable" }, { status: 404 });
  return Response.json({ match, at: Date.now() }, { headers: { "Cache-Control": "no-store" } });
}
