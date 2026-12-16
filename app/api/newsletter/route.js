import { admin } from "@/lib/supabase";
import { PAYS } from "@/lib/config";

// Inscription à la newsletter du week-end (l'envoi des e-mails sera branché plus tard, par ex. avec Brevo ou Resend)
export async function POST(req) {
  const db = admin();
  if (!db) return Response.json({ error: "La newsletter sera disponible très bientôt." }, { status: 503 });
  const { email, country, consent } = await req.json();
  const e = String(email || "").trim().toLowerCase();
  if (!consent) return Response.json({ error: "Coche la case pour accepter de recevoir la newsletter." }, { status: 400 });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) || e.length > 200) return Response.json({ error: "Adresse e-mail invalide." }, { status: 400 });
  const { error } = await db.from("newsletter").upsert({ email: e, country: PAYS[country] ? country : "FR" });
  if (error) return Response.json({ error: "Inscription impossible (as-tu lancé supabase/v2.sql ?)" }, { status: 500 });
  return Response.json({ ok: true });
}

// Désinscription
export async function DELETE(req) {
  const db = admin();
  if (!db) return Response.json({ ok: true });
  const { email } = await req.json();
  await db.from("newsletter").delete().eq("email", String(email || "").trim().toLowerCase());
  return Response.json({ ok: true });
}
