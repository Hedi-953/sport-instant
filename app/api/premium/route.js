import { admin } from "@/lib/supabase";

// Premium en mode test : « paiement fictif », possible UNIQUEMENT tant que le site est privé.
// Le jour de l'ouverture, cette route refuse et il faudra brancher un vrai paiement (Stripe par exemple).
const DEMO = process.env.SITE_PUBLIC !== "true";

async function who(req, db) {
  const token = (req.headers.get("authorization") || "").replace("Bearer ", "");
  const { data: { user } = {} } = await db.auth.getUser(token);
  return user;
}

export async function POST(req) {
  const db = admin();
  if (!db) return Response.json({ error: "Comptes pas encore configurés." }, { status: 503 });
  if (!DEMO) return Response.json({ error: "Le paiement n'est pas encore disponible." }, { status: 403 });
  const user = await who(req, db);
  if (!user) return Response.json({ error: "Connecte-toi d'abord." }, { status: 401 });
  const { plan } = await req.json();
  const days = plan === "an" ? 365 : 30;
  const until = new Date(Date.now() + days * 86400000).toISOString();
  const { error } = await db.from("profiles").update({ premium_until: until }).eq("id", user.id);
  if (error) return Response.json({ error: "Activation impossible (as-tu lancé supabase/v2.sql ?)" }, { status: 500 });
  return Response.json({ ok: true, until });
}

export async function DELETE(req) {
  const db = admin();
  if (!db) return Response.json({ error: "Comptes pas encore configurés." }, { status: 503 });
  const user = await who(req, db);
  if (!user) return Response.json({ error: "Connecte-toi d'abord." }, { status: 401 });
  await db.from("profiles").update({ premium_until: null }).eq("id", user.id);
  return Response.json({ ok: true });
}
