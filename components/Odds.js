"use client";
import { useEffect, useRef, useState } from "react";
import { BK, PARIS, PAYS, RG } from "@/lib/config";
import { oddsCols, bkName, goHref } from "@/lib/odds";
import { useApp } from "./Providers";
import AgeGate from "./AgeGate";

// Repère les cotes qui viennent de monter (↑) ou de baisser (↓)
export function useMoves(m) {
  const prev = useRef(null);
  const [moves, setMoves] = useState({});
  useEffect(() => {
    if (!m?.o) return;
    const now = {};
    m.o.forEach((r, b) => r.forEach((v, i) => { now[`${b}-${i}`] = v; }));
    if (prev.current) {
      const ch = {};
      for (const k in now) if (prev.current[k] != null && now[k] != null && now[k] !== prev.current[k]) ch[k] = now[k] > prev.current[k] ? "up" : "down";
      if (Object.keys(ch).length) {
        setMoves(ch);
        const t = setTimeout(() => setMoves({}), 20000);
        prev.current = now;
        return () => clearTimeout(t);
      }
    }
    prev.current = now;
  }, [m]);
  return moves;
}

export function Cell({ v, mv, best }) {
  return <td className={`${best ? "best" : ""} ${mv || ""}`}>{v.toFixed(2)}{mv && <span className="mv" aria-label={mv === "up" ? "en hausse" : "en baisse"}>{mv === "up" ? " ↑" : " ↓"}</span>}</td>;
}

// Comparateur de cotes : affiché seulement dans les pays où les paris en ligne privés sont autorisés.
// Sur la page d'un match, les cotes se mettent à jour toutes les 30 s (en direct) ou 2 min (avant le match).
export default function Odds({ m: initial }) {
  const { pays, profile, isAdult } = useApp();
  const [m, setM] = useState(initial);
  const moves = useMoves(m);
  useEffect(() => {
    if (!initial.o || initial.st === "done") return;
    const every = initial.st === "live" ? 30000 : 120000;
    const id = setInterval(async () => {
      if (document.hidden) return;
      try { const r = await fetch(`/api/match/${encodeURIComponent(initial.id)}`, { cache: "no-store" }); if (r.ok) setM((await r.json()).match); } catch {}
    }, every);
    return () => clearInterval(id);
  }, [initial]);

  if (!m.o) return <><h2 className="h4">Cotes</h2><p className="note">Pas de cotes pour cet événement.</p></>;
  if (m.st === "done") return <><h2 className="h4">Cotes</h2><p className="note">Paris fermés sur ce match.</p></>;
  if (!PARIS[pays]) return <><h2 className="h4">Cotes</h2><p className="note">Comparateur non affiché en {PAYS[pays]} : les paris en ligne y sont réservés à un opérateur d'État ou interdits.</p></>;
  if (m.oddsReal && pays !== "FR") return <><h2 className="h4">Cotes</h2><p className="note">Pour l'instant, seules les cotes des opérateurs agréés en France sont affichées.</p></>;
  if (!isAdult) return <><h2 className="h4">Comparateur de cotes</h2><AgeGate /></>;
  const { c, lab, best, top } = oddsCols(m);
  const mine = profile && profile.operator >= 0 ? m.o.findIndex((_, b) => bkName(m, b) === BK[profile.operator]) : -1;
  return (
    <div id="cotes">
      <h2 className="h4">Comparateur de cotes{m.ol ? " (vainqueur)" : ""}{m.st === "live" ? " en direct" : ""}</h2>
      <p className="note">{m.st === "live" ? "Mises à jour automatiquement toutes les 30 secondes." : "Mises à jour automatiquement."} Touche un opérateur pour parier chez lui.</p>
      <div className="scroll"><table className="odds">
        <thead><tr><th>Opérateur</th>{c.map(i => <th key={i}>{lab[i]}</th>)}<th></th></tr></thead>
        <tbody>{m.o.map((r, b) => (
          <tr key={b} className={b === mine ? "mine" : ""}>
            <td>{bkName(m, b)}{b === mine ? " · ton compte" : ""}</td>
            {c.map((i, k) => <Cell key={i} v={r[i]} mv={moves[`${b}-${i}`]} best={r[i] === best[k]} />)}
            <td><a className="bet" href={goHref(m, b)} rel="sponsored nofollow noopener" target="_blank">Parier</a></td>
          </tr>))}
        </tbody>
      </table></div>
      <a className="go" href={goHref(m, top)} rel="sponsored nofollow noopener" target="_blank">Meilleures cotes chez {bkName(m, top)} →</a>
      {mine >= 0 && mine !== top && <a className="go alt" href={goHref(m, mine)} rel="sponsored nofollow noopener" target="_blank">Parier sur ton compte {bkName(m, mine)} →</a>}
      <p className="rg">{RG}{m.oddsReal ? "" : " Opérateurs et cotes d'exemple."}</p>
    </div>
  );
}
