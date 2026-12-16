import { admin } from "@/lib/supabase";

// Suppression définitive du compte (RGPD) : profil, pronos, amis et ligues créées sont effacés avec lui
export async function DELETE(req) {
  const db = admin();
  if (!db) return Response.json({ error: "Comptes pas encore configurés." }, { status: 503 });
  const token = (req.headers.get("authorization") || "").replace("Bearer ", "");
  const { data: { user } = {} } = await db.auth.getUser(token);
  if (!user) return Response.json({ error: "Connecte-toi d'abord." }, { status: 401 });
  const { error } = await db.auth.admin.deleteUser(user.id);
  if (error) return Response.json({ error: "Suppression impossible, réessaie." }, { status: 500 });
  return Response.json({ ok: true });
}
