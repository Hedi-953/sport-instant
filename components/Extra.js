import Link from "next/link";
import { slugify } from "@/lib/slug";

const TITLE = { V: "Victoire", N: "Nul", D: "Défaite" };
export function Form({ f }) {
  if (!f?.length) return <span className="note">Pas encore de matchs</span>;
  return <span className="form">{f.map((x, i) => <i key={i} className={x} title={TITLE[x]}>{x}</i>)}</span>;
}

// Statistiques, forme récente et face-à-face sur la page d'un match
export function MatchExtra({ m, x }) {
  if (!x) return null;
  return (
    <>
      {x.stats.length > 0 && <>
        <h2 className="h4">Statistiques</h2>
        <div className="stats">{x.stats.map(([l, h, a, u]) => {
          const ph = Math.round((Number(h) / (Number(h) + Number(a) || 1)) * 100);
          return (
            <div className="stat" key={l}><span className="lab">{l}</span><b>{h}{u}</b>
              <div className="bar"><span style={{ width: `${ph}%` }} /><span style={{ width: `${100 - ph}%` }} /></div><b>{a}{u}</b></div>
          );
        })}</div>
      </>}
      <h2 className="h4">Forme récente</h2>
      <p className="formrow"><Link href={`/equipe/${slugify(m.h)}`}>{m.h}</Link><Form f={x.formH} /></p>
      <p className="formrow"><Link href={`/equipe/${slugify(m.a)}`}>{m.a}</Link><Form f={x.formA} /></p>
      <h2 className="h4">Face-à-face</h2>
      {x.h2h.length ? <ul className="h2h">{x.h2h.map((r, i) => <li key={i}><span className="note">{r.date}</span><span>{r.label}</span></li>)}</ul> : <p className="note">Pas de confrontation récente.</p>}
    </>
  );
}

export function Standings({ table, unit, hl }) {
  if (!table?.length) return <p className="note">Classement pas encore disponible pour cette compétition.</p>;
  return (
    <div className="scroll"><table className="std">
      <thead><tr><th>#</th><th>Équipe</th><th className="n">{unit}</th>{table[0].form && <th className="n">Forme</th>}</tr></thead>
      <tbody>{table.map((r, i) => (
        <tr key={r.name} className={r.name === hl ? "me" : ""}>
          <td>{i + 1}</td><td><Link href={`/equipe/${slugify(r.name)}`}>{r.name}</Link></td><td className="n">{r.pts}</td>
          {r.form && <td className="n"><Form f={r.form} /></td>}
        </tr>))}
      </tbody>
    </table></div>
  );
}

export function Fixtures({ rows, empty }) {
  if (!rows?.length) return <p className="note">{empty}</p>;
  return (
    <div className="scroll"><table className="std"><tbody>{rows.map((r, i) => (
      <tr key={i}><td>{r.date}</td><td>{r.id ? <Link href={`/match/${r.id}`}>{r.label}</Link> : r.label}</td>
        <td className="n">{r.score ? <span className="form">{r.score} {r.r && <i className={r.r}>{r.r}</i>}</span> : r.hour || ""}</td></tr>))}
    </tbody></table></div>
  );
}

export function TodayList({ ms }) {
  if (!ms.length) return null;
  return <><h2 className="h4">Aujourd'hui</h2><ul className="h2h">{ms.map(m => <li key={m.id}><Link href={`/match/${m.id}`}>{m.t} · {m.h}{m.race ? "" : ` – ${m.a}`}{m.sh != null && !m.race ? ` (${m.sh} – ${m.sa})` : ""}</Link></li>)}</ul></>;
}
