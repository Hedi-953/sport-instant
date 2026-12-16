import { admin } from "@/lib/supabase";

async function who(req, db) {
  const token = (req.headers.get("authorization") || "").replace("Bearer ", "");
  const { data: { user } = {} } = await db.auth.getUser(token);
  return user;
}

// Liste des ligues privées de l'utilisateur, avec leur classement
export async function GET(req) {
  const db = admin();
  if (!db) return Response.json({ error: "Pronos pas encore configurés." }, { status: 503 });
  const user = await who(req, db);
  if (!user) return Response.json({ error: "Connecte-toi d'abord." }, { status: 401 });
  const { data, error } = await db.rpc("my_leagues", { p_user: user.id });
  if (error) return Response.json({ error: "Ligues indisponibles (as-tu lancé supabase/ligues.sql ?)" }, { status: 500 });
  const leagues = [];
  for (const r of data || []) {
    let l = leagues.find(x => x.id === r.league_id);
    if (!l) leagues.push(l = { id: r.league_id, name: r.name, code: r.code, owner: r.is_owner, members: [] });
    l.members.push({ id: r.member, pseudo: r.pseudo, points: r.points, premium: !!r.premium });
  }
  return Response.json({ leagues });
}

// Créer, rejoindre ou quitter une ligue
export async function POST(req) {
  const db = admin();
  if (!db) return Response.json({ error: "Pronos pas encore configurés." }, { status: 503 });
  const user = await who(req, db);
  if (!user) return Response.json({ error: "Connecte-toi d'abord." }, { status: 401 });
  const { action, name, code, id } = await req.json();
  if (action === "create") {
    const n = String(name || "").trim();
    if (n.length < 2 || n.length > 30) return Response.json({ error: "Le nom doit faire entre 2 et 30 caractères." }, { status: 400 });
    const { data, error } = await db.rpc("create_league", { p_user: user.id, p_name: n });
    if (error) return Response.json({ error: error.message.includes("15 ans") ? "Les ligues sont réservées aux 15 ans et plus." : error.message.includes("Trop") ? "Tu as déjà créé 10 ligues." : "Création impossible." }, { status: 400 });
    return Response.json({ ok: true, code: data });
  }
  if (action === "join") {
    const { data, error } = await db.rpc("join_league", { p_user: user.id, p_code: String(code || "") });
    if (error) return Response.json({ error: error.message.includes("15 ans") ? "Les ligues sont réservées aux 15 ans et plus." : error.message.includes("complète") ? "Cette ligue est complète (50 membres)." : "Code inconnu." }, { status: 400 });
    return Response.json({ ok: true, name: data });
  }
  if (action === "leave") {
    await db.rpc("leave_league", { p_user: user.id, p_league: Number(id) });
    return Response.json({ ok: true });
  }
  return Response.json({ error: "Action inconnue." }, { status: 400 });
}
