import Link from "next/link";
import { notFound } from "next/navigation";
import { getMatch } from "@/lib/data";
import { Events, Lineups } from "@/components/MatchParts";
import { TvLine, TvAll } from "@/components/Tv";
import Odds from "@/components/Odds";
import Prono from "@/components/Prono";
import Ad from "@/components/Ad";
import { MatchExtra } from "@/components/Extra";
import LiveRefresh from "@/components/LiveRefresh";
import { getMatchExtra } from "@/lib/teams";
import Community from "@/components/Community";
import Share from "@/components/Share";

export const revalidate = 30;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { match: m } = await getMatch(id);
  return { title: m ? (m.race ? m.h : `${m.h} – ${m.a}`) : "Match" };
}

export default async function MatchPage({ params, searchParams }) {
  const { id } = await params;
  const { lien } = (await searchParams) || {};
  const { match: m, sample } = await getMatch(id);
  if (!m) notFound();
  const extra = await getMatchExtra(m, sample).catch(() => null);
  return (
    <main className="band">
      <div className="wrap grid">
        <div className="page" style={{ margin: 0 }}>
          <Link className="back" href="/#matchs">← Tous les matchs</Link>
          <p className="note">{m.s} · {m.c}{sample ? " · données d'exemple" : ""}</p>
          <h1>{m.race ? m.h : `${m.h} ${m.sh ?? ""} – ${m.sa ?? ""} ${m.a}`}</h1>
          <p className={`when ${m.st === "live" ? "live" : ""}`} style={{ fontWeight: 700 }}>{m.st === "live" ? "En direct · " : ""}{m.t}{m.race ? ` · ${m.a}` : ""}</p>
          <TvLine m={m} />
          <p><Link className="go alt" href={`/avant-match/${m.id}`}>Avant-match à partager →</Link></p>
          <LiveRefresh live={m.st === "live"} />
          <Events m={m} />
          <MatchExtra m={m} x={extra} />
          <Lineups m={m} />
          {lien === "bientot" && <p className="sample">Le lien vers cet opérateur n'est pas encore configuré.</p>}
          <Community m={m} />
          <Odds m={m} />
          <Prono m={m} />
          <h2 className="h4">Partager</h2>
          <Share path={`/match/${m.id}`} text={`${m.race ? m.h : `${m.h} ${m.sh ?? ""} – ${m.sa ?? ""} ${m.a}`} sur Sport Instant :`} image={`/api/og/${m.id}`} />
          <h2 className="h4">Chaînes dans tous les pays</h2>
          <TvAll m={m} />
        </div>
        <aside>
          <Ad place="side" className="rect sticker" title="Votre pub ici" text="Encart 300 × 250" />
          <Ad place="side2" className="rect" title="Publicité 300 × 600" text="Demi-page" />
        </aside>
      </div>
    </main>
  );
}
