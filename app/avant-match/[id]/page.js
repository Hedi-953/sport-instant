import Link from "next/link";
import { notFound } from "next/navigation";
import { getMatch } from "@/lib/data";
import { getMatchExtra } from "@/lib/teams";
import { MatchExtra } from "@/components/Extra";
import { TvLine, TvAll } from "@/components/Tv";
import Odds from "@/components/Odds";
import Community from "@/components/Community";
import Share from "@/components/Share";
import Ad from "@/components/Ad";

export const revalidate = 60;

const title = m => (m.race ? m.h : `${m.h} – ${m.a}`);

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { match: m } = await getMatch(id);
  if (!m) return { title: "Avant-match" };
  const t = `Avant-match ${title(m)}`;
  const d = `${m.c} : forme, face-à-face, chaînes TV, cotes et pronos de la communauté.`;
  return { title: t, description: d, openGraph: { title: t, description: d, images: [`/api/og/${m.id}`] }, twitter: { card: "summary_large_image", images: [`/api/og/${m.id}`] } };
}

export default async function PreMatch({ params }) {
  const { id } = await params;
  const { match: m, sample } = await getMatch(id);
  if (!m) notFound();
  const extra = await getMatchExtra(m, sample).catch(() => null);
  return (
    <main className="band">
      <div className="wrap grid">
        <div className="page" style={{ margin: 0 }}>
          <Link className="back" href={`/match/${m.id}`}>← Fiche du match</Link>
          <p className="note">{m.s} · {m.c}{sample ? " · données d'exemple" : ""}</p>
          <h1>Avant-match : {title(m)}</h1>
          <p className="when" style={{ fontWeight: 700 }}>{m.st === "live" ? `En direct · ${m.t}` : m.st === "done" ? `Terminé${m.sh != null ? ` · ${m.sh} – ${m.sa}` : ""}` : `Coup d'envoi : ${m.t}`}</p>
          <img className="ogprev" src={`/api/og/${m.id}`} alt={`Affiche du match ${title(m)}`} width="1200" height="630" />
          <Share path={`/avant-match/${m.id}`} text={`Avant-match ${title(m)} sur Sport Instant :`} image={`/api/og/${m.id}`} />
          <h2 className="h4">Où le regarder</h2>
          <TvLine m={m} />
          <MatchExtra m={m} x={extra} />
          <Community m={m} />
          <Odds m={m} />
          <p><Link className="go" href={`/match/${m.id}`}>Faire mon prono gratuit →</Link></p>
          <h2 className="h4">Chaînes dans tous les pays</h2>
          <TvAll m={m} />
        </div>
        <aside><Ad place="side" className="rect sticker" title="Votre pub ici" text="Encart 300 × 250" /></aside>
      </div>
    </main>
  );
}
