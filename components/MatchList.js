"use client";
import { useState } from "react";
import Link from "next/link";
import { TvLine } from "./Tv";

export default function MatchList({ matches }) {
  const [sport, setSport] = useState("Tous");
  // Le football reste toujours dans les filtres, même un jour sans match
  const sports = ["Tous", ...new Set(["Football", ...matches.map(m => m.s)])];
  const shown = matches.filter(m => sport === "Tous" || m.s === sport);
  return (
    <>
      <div className="chips" role="group" aria-label="Filtrer par sport">
        {sports.map(s => <button key={s} type="button" aria-pressed={s === sport} onClick={() => setSport(s)}>{s}</button>)}
      </div>
      {!shown.length && <p className="note">Aucun match de {sport.toLowerCase()} prévu pour le moment dans les compétitions suivies.</p>}
      {shown.map(m => {
        const sc = m.sh != null;
        return (
          <article className="m" key={m.id}>
            <div className="row">
              <div className={`when ${m.st === "live" ? "live" : ""}`}>{m.t}</div>
              {m.race
                ? <div className="teams"><div><span>{m.h}</span></div><div className="note">{m.a}</div></div>
                : <div className="teams"><div><span>{m.h}</span><span>{sc ? m.sh : ""}</span></div><div><span>{m.a}</span><span>{sc ? m.sa : ""}</span></div></div>}
              <div className="comp">{m.s} · {m.c}</div>
            </div>
            <TvLine m={m} />
            <Link className="more" href={`/match/${m.id}`}>Temps forts, compositions, cotes, pronos →</Link>
          </article>
        );
      })}
    </>
  );
}
