import Link from "next/link";
import { notFound } from "next/navigation";
import { getCompetition } from "@/lib/teams";
import { Standings, Fixtures, TodayList } from "@/components/Extra";
import Ad from "@/components/Ad";

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const c = await getCompetition((await params).slug);
  return { title: c ? c.name : "Compétition" };
}

export default async function CompPage({ params }) {
  const c = await getCompetition((await params).slug);
  if (!c) notFound();
  return (
    <main className="band">
      <div className="wrap grid">
        <div className="page" style={{ margin: 0 }}>
          <Link className="back" href="/#matchs">← Tous les matchs</Link>
          <p className="note">{c.s}{c.real ? "" : " · données d'exemple"}</p>
          <h1>{c.name}</h1>
          <TodayList ms={c.today} />
          <h2 className="h4">Classement</h2>
          <Standings table={c.table} unit={c.unit} />
          {c.next.length > 0 && <><h2 className="h4">Prochaine journée</h2><Fixtures rows={c.next} /></>}
          {c.last.length > 0 && <><h2 className="h4">Derniers résultats</h2><Fixtures rows={c.last} /></>}
        </div>
        <aside><Ad place="side" className="rect sticker" title="Votre pub ici" text="Encart 300 × 250" /></aside>
      </div>
    </main>
  );
}
