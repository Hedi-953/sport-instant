import { admin } from "@/lib/supabase";

// Page de contrôle des comptes (protégée par le mot de passe du site) : aucun secret, juste « ça marche ou pas »
export const dynamic = "force-dynamic";

export async function GET() {
  const out = {
    adresse_supabase: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    cle_publique: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    cle_secrete: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
  const db = admin();
  if (db) {
    const check = async (label, q) => { const { error, count } = await q; out[label] = error ? `erreur : ${error.message}` : `ok${count != null ? ` (${count})` : ""}`; };
    await check("table_profils", db.from("profiles").select("id", { count: "exact", head: true }));
    await check("table_pronos", db.from("bets").select("id", { count: "exact", head: true }));
    await check("table_ligues", db.from("leagues").select("id", { count: "exact", head: true }));
    await check("table_newsletter_v2", db.from("newsletter").select("email", { count: "exact", head: true }));
    await check("premium_v2", db.from("profiles").select("premium_until", { head: true }));
    await check("communaute_v2", db.rpc("community_picks", { p_match: "test" }));
  }
  return Response.json(out, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
