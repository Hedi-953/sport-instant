import Link from "next/link";
import { notFound } from "next/navigation";
import { getTeam } from "@/lib/teams";
import { Form, Standings, Fixtures, TodayList } from "@/components/Extra";
import Fav from "@/components/Fav";
import Ad from "@/components/Ad";

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const t = await getTeam((await params).slug);
  return { title: t ? t.name : "Équipe" };
}

export default async function TeamPage({ params }) {
  const t = await getTeam((await params).slug);
  if (!t) notFound();
  return (
    <main className="band">
      <div className="wrap grid">
        <div className="page" style={{ margin: 0 }}>
          <Link className="back" href="/#matchs">← Tous les matchs</Link>
          <p className="note">{t.s} · <Link href={`/competition/${t.compSlug}`}>{t.comp}</Link>{t.real ? "" : " · données d'exemple"}</p>
          <h1>{t.name}</h1>
          <p><Fav name={t.name} big /></p>
          <h2 className="h4">Forme</h2>
          <Form f={t.form} />
          <TodayList ms={t.today} />
          <h2 className="h4">Calendrier</h2>
          <Fixtures rows={t.next} empty="Calendrier pas encore disponible." />
          <h2 className="h4">Derniers résultats</h2>
          <Fixtures rows={t.last} empty="Résultats pas encore disponibles." />
          <h2 className="h4">Classement · <Link href={`/competition/${t.compSlug}`}>{t.comp}</Link></h2>
          <Standings table={t.table} unit={t.unit} hl={t.name} />
        </div>
        <aside><Ad place="side" className="rect sticker" title="Votre pub ici" text="Encart 300 × 250" /></aside>
      </div>
    </main>
  );
}
