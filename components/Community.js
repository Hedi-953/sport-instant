"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { oddsCols } from "@/lib/odds";
import { rnd } from "@/lib/sample";

// Pourcentage des membres qui ont choisi chaque issue (compté sur les pronos gratuits)
export default function Community({ m }) {
  const [counts, setCounts] = useState(null);
  useEffect(() => {
    if (!supabase || !m.o) return;
    supabase.rpc("community_picks", { p_match: m.id }).then(({ data }) => setCounts(data || []));
  }, [m.id, m.o]);
  if (!m.o) return null;
  const { c, lab } = oddsCols(m);
  let total = (counts || []).reduce((t, x) => t + Number(x.n), 0);
  let rows = c.map(i => ({ i, n: Number((counts || []).find(x => x.pick === i)?.n || 0) }));
  const demo = !total && /^\d+$/.test(String(m.id)); // match d'exemple sans vrai prono : chiffres d'exemple
  if (demo) { rows = c.map((i, k) => ({ i, n: 10 + rnd(m.id + "c" + k, 60) })); total = rows.reduce((t, r) => t + r.n, 0); }
  return (
    <>
      <h2 className="h4">Ce que pense la communauté</h2>
      {total ? (
        <div className="comm">{rows.map(r => {
          const p = Math.round((r.n / total) * 100);
          return <div key={r.i} className="cbar"><span className="cl">{lab[r.i]}</span><div className="bar"><span style={{ width: `${p}%` }} /></div><b>{p} %</b></div>;
        })}<p className="note">{demo ? "Chiffres d'exemple." : `${total} prono${total > 1 ? "s" : ""} de membres.`}</p></div>
      ) : <p className="note">Pas encore de prono sur ce match. Sois le premier !</p>}
    </>
  );
}
