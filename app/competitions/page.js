import Link from "next/link";
import { catalog } from "@/lib/teams";

export const revalidate = 600;
export const metadata = { title: "Classements et calendriers", description: "Classements, calendriers et résultats de toutes les compétitions suivies : football, basket, rugby, handball, volley." };

export default async function Page() {
  const { comps, teams } = await catalog();
  const bySport = {};
  for (const [slug, c] of comps) (bySport[c.s] ||= []).push({ slug, ...c, n: [...teams.values()].filter(t => t.comp === c.name).length });
  return (
    <main className="band">
      <div className="wrap">
        <div className="head"><h2>Classements et calendriers</h2></div>
        {Object.entries(bySport).map(([s, list]) => (
          <section key={s} style={{ marginBottom: 28 }}>
            <h3 className="h4">{s}</h3>
            <div className="clist">{list.map(c => (
              <Link key={c.slug} className="citem" href={`/competition/${c.slug}`}><b>{c.name}</b><span className="note">Classement, calendrier, résultats{c.real ? "" : " · exemple"}</span></Link>
            ))}</div>
          </section>
        ))}
      </div>
    </main>
  );
}
