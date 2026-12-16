import { admin } from "@/lib/supabase";
import { getMatch } from "@/lib/data";
import { oddsCols, canBet } from "@/lib/odds";

// Enregistre un prono gratuit. La cote est relue ici pour qu'on ne puisse pas la trafiquer.
export async function POST(req) {
  const db = admin();
  if (!db) return Response.json({ error: "Pronos pas encore configurés." }, { status: 503 });
  const token = (req.headers.get("authorization") || "").replace("Bearer ", "");
  const { data: { user } = {} } = await db.auth.getUser(token);
  if (!user) return Response.json({ error: "Connecte-toi pour faire un prono." }, { status: 401 });

  const { match, pick, stake } = await req.json();
  const { match: m } = await getMatch(match);
  if (!m || !canBet(m)) return Response.json({ error: "Les pronos sont fermés sur ce match." }, { status: 400 });
  const { c, lab, best } = oddsCols(m);
  const k = c.indexOf(Number(pick));
  if (k < 0) return Response.json({ error: "Choix invalide." }, { status: 400 });
  if (!Number.isInteger(stake) || stake < 10) return Response.json({ error: "Mise minimum : 10 points." }, { status: 400 });

  const { data, error } = await db.rpc("place_bet", { p_user: user.id, p_match: m.id, p_pick: c[k], p_label: lab[c[k]], p_odd: best[k], p_stake: stake });
  if (error) return Response.json({ error: error.message.includes("15 ans") ? "Les pronos sont réservés aux 15 ans et plus." : error.message.includes("points") ? "Tu n'as pas assez de points." : "Erreur, réessaie." }, { status: 400 });
  return Response.json({ ok: true, points: data, odd: best[k], stake });
}
