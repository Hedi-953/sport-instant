"use client";
import { BK, BK_LINKS, PARIS, PAYS, RG } from "@/lib/config";
import { oddsCols } from "@/lib/odds";
import { useApp } from "./Providers";

// Comparateur de cotes : affiché seulement dans les pays où les paris en ligne privés sont autorisés.
export default function Odds({ m }) {
  const { pays, profile } = useApp();
  if (!m.o) return <><h2 className="h4">Cotes</h2><p className="note">Pas de cotes pour cet événement.</p></>;
  if (m.st === "done") return <><h2 className="h4">Cotes</h2><p className="note">Paris fermés sur ce match.</p></>;
  if (!PARIS[pays]) return <><h2 className="h4">Cotes</h2><p className="note">Comparateur non affiché en {PAYS[pays]} : les paris en ligne y sont réservés à un opérateur d'État ou interdits.</p></>;
  const { c, lab, best, top } = oddsCols(m);
  const mine = profile && profile.operator >= 0 ? profile.operator : -1;
  return (
    <>
      <h2 className="h4">Comparateur de cotes{m.ol ? " (vainqueur)" : ""}{m.st === "live" ? " en direct" : ""}</h2>
      <div className="scroll"><table className="odds">
        <thead><tr><th>Opérateur</th>{c.map(i => <th key={i}>{lab[i]}</th>)}</tr></thead>
        <tbody>{m.o.map((r, b) => (
          <tr key={b} className={b === mine ? "mine" : ""}>
            <td>{BK[b]}{b === mine ? " · ton compte" : ""}</td>
            {c.map((i, k) => <td key={i} className={r[i] === best[k] ? "best" : ""}>{r[i].toFixed(2)}</td>)}
          </tr>))}
        </tbody>
      </table></div>
      <a className="go" href={BK_LINKS[top] || "#"} rel="sponsored noopener" target="_blank">Meilleures cotes chez {BK[top]} →</a>
      {mine >= 0 && mine !== top && <a className="go alt" href={BK_LINKS[mine] || "#"} rel="sponsored noopener" target="_blank">Parier sur ton compte {BK[mine]} →</a>}
      <p className="rg">{RG}</p>
    </>
  );
}
