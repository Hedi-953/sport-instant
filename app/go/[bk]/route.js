// Redirection vers l'opérateur de paris choisi.
// Mets tes liens d'affiliation dans Vercel, variable BOOKMAKER_LINKS, sous la forme :
//   winamax_fr=https://ton-lien...,betclic_fr=https://ton-lien...
// Sans lien d'affiliation, on envoie vers le site officiel de l'opérateur (aucune commission dans ce cas).
const HOME = {
  winamax_fr: "https://www.winamax.fr/paris-sportifs",
  betclic_fr: "https://www.betclic.fr",
  unibet_fr: "https://www.unibet.fr/sport",
  pmu_fr: "https://paris-sportifs.pmu.fr",
  parionssport_fr: "https://www.enligne.parionssport.fdj.fr",
  netbet_fr: "https://www.netbet.fr",
};

function links() {
  const out = {};
  for (const part of (process.env.BOOKMAKER_LINKS || "").split(",")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  // Ancien réglage : opérateurs génériques A, B, C, D
  (process.env.NEXT_PUBLIC_BOOKMAKER_LINKS || "").split(",").forEach((u, i) => { if (u.trim().startsWith("http")) out[`op${i}`] ??= u.trim(); });
  return out;
}

export async function GET(req, { params }) {
  const { bk } = await params;
  const url = new URL(req.url);
  const target = links()[bk] || HOME[bk];
  console.log(`Clic opérateur ${bk} (match ${url.searchParams.get("m") || "?"})`);
  if (!target || !/^https:\/\//.test(target)) {
    const back = new URL(`/match/${url.searchParams.get("m") || ""}`, url);
    back.searchParams.set("lien", "bientot");
    return Response.redirect(back, 302);
  }
  return new Response(null, { status: 302, headers: { Location: target, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
