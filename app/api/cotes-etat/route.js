import { getMatches } from "@/lib/data";
import { oddsStatus, sportKeys } from "@/lib/oddsapi";

// Page de contrôle des vraies cotes (protégée par le mot de passe du site comme le reste) :
// ne montre aucun secret, seulement si la clé marche et combien de cotes arrivent.
export const dynamic = "force-dynamic";

export async function GET() {
  const { matches, covered } = await getMatches();
  const real = matches.filter(m => covered.includes(m.s));
  return Response.json({
    cle_configuree: !!process.env.ODDS_API_KEY,
    competitions_demandees: sportKeys(real),
    reponses: oddsStatus.sports,
    credits_restants: oddsStatus.remaining,
    credits_utilises: oddsStatus.used,
    matchs_reels: real.length,
    matchs_reels_avec_cotes: real.filter(m => m.oddsReal).map(m => `${m.h} – ${m.a} (${m.c})`),
    matchs_reels_sans_cotes: real.filter(m => !m.oddsReal && m.st !== "done").map(m => `${m.h} – ${m.a} (${m.c})`),
  }, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
