"use client";
import { PARIS } from "@/lib/config";
import { oddsCols, bkName, goHref } from "@/lib/odds";
import { useApp } from "./Providers";
import { useMoves } from "./Odds";

// Meilleures cotes d'un match, directement dans la liste, avec redirection vers l'opérateur
export default function OddsLine({ m }) {
  const { pays, isAdult } = useApp();
  const moves = useMoves(m);
  if (!m.o || m.st === "done" || !PARIS[pays] || (m.oddsReal && pays !== "FR")) return null;
  if (!isAdult) return null; // un seul bandeau 18+ au-dessus de la liste
  const { c, best, top } = oddsCols(m);
  const short = m.ol || ["1", "N", "2"];
  const who = c.map((i, k) => m.o.findIndex(r => r[i] === best[k]));
  return (
    <div className="oline">
      <span className="note">Cotes{m.st === "live" ? " en direct" : ""} :</span>
      {c.map((i, k) => {
        const mv = moves[`${who[k]}-${i}`];
        return (
          <a key={i} className={`oc ${mv || ""}`} href={goHref(m, who[k])} rel="sponsored nofollow noopener" target="_blank" title={`Meilleure cote chez ${bkName(m, who[k])}`}>
            <small>{short[i]}</small> <b>{best[k].toFixed(2)}</b>{mv === "up" ? " ↑" : mv === "down" ? " ↓" : ""}
          </a>
        );
      })}
      <a className="ogo" href={goHref(m, top)} rel="sponsored nofollow noopener" target="_blank">Parier chez {bkName(m, top)} →</a>
      <span className="note p18">18+</span>
    </div>
  );
}
