import { admin } from "@/lib/supabase";

// Ajoute un ami à partir de son code d'invitation
export async function POST(req) {
  const db = admin();
  if (!db) return Response.json({ error: "Pronos pas encore configurés." }, { status: 503 });
  const token = (req.headers.get("authorization") || "").replace("Bearer ", "");
  const { data: { user } = {} } = await db.auth.getUser(token);
  if (!user) return Response.json({ error: "Connecte-toi d'abord." }, { status: 401 });
  const { code } = await req.json();
  const { data, error } = await db.rpc("add_friend", { p_user: user.id, p_code: String(code || "") });
  if (error) return Response.json({ error: error.message.includes("propre") ? "C'est ton propre code." : "Code inconnu." }, { status: 400 });
  return Response.json({ ok: true, pseudo: data });
}
