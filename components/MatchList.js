"use client";
import { useState } from "react";
import Link from "next/link";
import { TvLine } from "./Tv";
import Fav from "./Fav";
import OddsLine from "./OddsLine";
import AgeGate from "./AgeGate";
import { PARIS } from "@/lib/config";
import { useApp } from "./Providers";
import { useLive } from "./Live";
import { slugify } from "@/lib/slug";
import { TEAM } from "@/lib/config";

const compName = m => String(m.c || "").split(",")[0].trim();

function Team({ m, name, score }) {
  const linked = TEAM[m.s];
  return (
    <div>
      <span>{linked ? <Link className="tm" href={`/equipe/${slugify(name)}`}>{name}</Link> : name}{linked && <Fav name={name} />}</span>
      <span>{score}</span>
    </div>
  );
}

export default function MatchList() {
  const { matches, changed } = useLive();
  const { isFav, isAdult, pays } = useApp();
  const [sport, setSport] = useState("Tous");
  // Le football reste toujours dans les filtres, même un jour sans match
  const sports = ["Tous", ...new Set(["Football", ...matches.map(m => m.s)])];
  // Les matchs favoris passent en premier
  const shown = matches.filter(m => sport === "Tous" || m.s === sport).sort((a, b) => isFav(b) - isFav(a));
  return (
    <>
      <div className="chips" role="group" aria-label="Filtrer par sport">
        {sports.map(s => <button key={s} type="button" aria-pressed={s === sport} onClick={() => setSport(s)}>{s}</button>)}
      </div>
      {!isAdult && PARIS[pays] && matches.some(m => m.o && m.st !== "done") && <AgeGate small />}
      {!shown.length && <p className="note">Aucun match de {sport.toLowerCase()} prévu pour le moment dans les compétitions suivies.</p>}
      {shown.map(m => {
        const sc = m.sh != null;
        return (
          <article className="m" key={m.id}>
            <div className={`row ${changed[m.id] ? "flash" : ""}`} key={changed[m.id] || 0}>
              <div className={`when ${m.st === "live" ? "live" : ""}`}>{m.t}</div>
              {m.race
                ? <div className="teams"><div><span>{m.h}</span></div><div className="note">{m.a}</div></div>
                : <div className="teams"><Team m={m} name={m.h} score={sc ? m.sh : ""} /><Team m={m} name={m.a} score={sc ? m.sa : ""} /></div>}
              <div className="comp">{m.s} · {TEAM[m.s] && !m.race ? <Link href={`/competition/${slugify(compName(m))}`}>{m.c}</Link> : m.c}</div>
            </div>
            <TvLine m={m} />
            <OddsLine m={m} />
            <Link className="more" href={`/match/${m.id}`}>Temps forts, stats, compositions, cotes, pronos →</Link>
          </article>
        );
      })}
    </>
  );
}
