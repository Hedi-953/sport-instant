import { TEAM } from "@/lib/config";

export function Events({ m }) {
  if (!m.ev?.length) return <><h2 className="h4">Temps forts</h2><p className="note">{m.st === "next" ? "Le match n'a pas commencé." : "Pas encore de temps forts."}</p></>;
  return (
    <><h2 className="h4">Temps forts</h2>
      <ol className="ev">{m.ev.map((e, i) => <li key={i}><span>{e[0]}</span><b>{e[1]}</b> {e[2]}</li>)}</ol></>
  );
}

export function Lineups({ m }) {
  if (m.grid) {
    return (
      <><h2 className="h4">{m.grid.off ? "Résultat" : "Grille de départ"} <span className={`badge ${m.grid.off ? "off" : ""}`}>{m.grid.off ? "Officiel" : "Provisoire"}</span></h2>
        <div className="scroll"><table><tbody>{m.grid.l.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div></>
    );
  }
  if (!TEAM[m.s]) return null;
  if (!m.lu) {
    return <><h2 className="h4">Compositions</h2><p className="note">{m.st === "next" ? "Compositions probables pas encore disponibles. Les officielles sont publiées environ 1 h avant le coup d'envoi." : "Compositions non communiquées par la source de données."}</p></>;
  }
  const Col = ({ n, l }) => <div><b>{n}</b><ol>{l.map(x => <li key={x}>{x}</li>)}</ol></div>;
  return (
    <><h2 className="h4">Compositions <span className={`badge ${m.lu.off ? "off" : ""}`}>{m.lu.off ? "Officielles" : "Probables"}</span></h2>
      <div className="lu"><Col n={m.h} l={m.lu.h} /><Col n={m.a} l={m.lu.a} /></div>
      {!m.lu.off && <p className="note">Remplacées par les compositions officielles dès leur publication.</p>}</>
  );
}
