import Link from "next/link";
import { getMatches } from "@/lib/data";
import { oddsCols, bkName } from "@/lib/odds";
import { PAYS, RG } from "@/lib/config";
import Newsletter from "@/components/Newsletter";

export const revalidate = 600;
export const metadata = { title: "Newsletter du week-end" };

// Aperçu de la newsletter, construit automatiquement à partir des matchs à venir
export default async function Page() {
  const { matches } = await getMatches();
  const next = matches.filter(m => m.st !== "done").slice(0, 8);
  const odds = next.filter(m => m.o).slice(0, 4);
  return (
    <main className="band">
      <div className="wrap">
        <div className="head"><h2>Newsletter du week-end</h2><span className="note">Aperçu généré automatiquement</span></div>
        <Newsletter preview={false} />
        <article className="mail">
          <p className="note">De : Sport Instant · Objet : Ton week-end sport 🏟️</p>
          <h3>Salut ! Voici ton programme du week-end</h3>
          <h4>À la télé (France)</h4>
          <table className="std"><tbody>{next.map(m => (
            <tr key={m.id}><td>{m.t}</td><td><Link href={`/avant-match/${m.id}`}>{m.race ? m.h : `${m.h} – ${m.a}`}</Link><br /><small className="note">{m.c}</small></td><td className="n">{(m.tv.FR || ["—"]).map(c => c.replace("*", "")).join(", ")}</td></tr>
          ))}</tbody></table>
          {odds.length > 0 && <>
            <h4>Les meilleures cotes (18+)</h4>
            <table className="std"><tbody>{odds.map(m => {
              const { c, lab, best, top } = oddsCols(m);
              return <tr key={m.id}><td>{m.race ? m.h : `${m.h} – ${m.a}`}</td><td className="n">{c.map((i, k) => `${lab[i].split(" · ")[0]} ${best[k].toFixed(2)}`).join(" · ")}</td><td className="n">{bkName(m, top)}</td></tr>;
            })}</tbody></table>
            <p className="note">{RG}</p>
          </>}
          <p>Bon week-end de sport ! <br /><small className="note">Tu reçois cet e-mail parce que tu t'es inscrit sur Sport Instant. Pays : {PAYS.FR}. Se désinscrire en un clic.</small></p>
        </article>
      </div>
    </main>
  );
}
