"use client";
import { useState } from "react";
import Link from "next/link";
import { oddsCols, canBet } from "@/lib/odds";
import { supabase } from "@/lib/supabase";
import { useApp } from "./Providers";
import Share from "./Share";

// Prono gratuit avec des points fictifs. La cote est relue côté serveur (route /api/bet).
export default function Prono({ m }) {
  const { session, profile, refresh, enabled, canPronos } = useApp();
  const [pick, setPick] = useState(null);
  const [stake, setStake] = useState(100);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  if (!canBet(m)) return null;
  if (profile && !canPronos) return <div className="pr"><h2 className="h4">Prono gratuit, sans argent</h2><p className="note">Les pronos sont réservés aux membres de 15 ans et plus.</p></div>;
  const { c, lab, best } = oddsCols(m);

  async function submit() {
    if (!enabled) return setMsg("Les pronos seront actifs une fois Supabase configuré (voir le guide).");
    if (!session) return setMsg("Connecte-toi d'abord pour faire un prono.");
    if (pick == null) return setMsg("Choisis un résultat.");
    setBusy(true);
    const res = await fetch("/api/bet", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ match: m.id, pick, stake: Math.floor(stake) }),
    });
    const out = await res.json();
    setBusy(false);
    if (!res.ok) return setMsg(out.error || "Erreur, réessaie.");
    setMsg(`Prono validé : ${out.stake} pts sur « ${lab[pick]} ». Gain possible : ${Math.round(out.stake * out.odd)} pts.`);
    setDone(lab[pick]);
    refresh();
  }

  return (
    <div className="pr">
      <h2 className="h4">Prono gratuit, sans argent</h2>
      <div className="pick">
        {c.map((i, k) => <button key={i} type="button" className="pk" aria-pressed={pick === i} onClick={() => setPick(i)}>{lab[i]} · <b>{best[k].toFixed(2)}</b></button>)}
      </div>
      <div className="stake">
        <label htmlFor={`mise${m.id}`}>Mise</label>
        <input id={`mise${m.id}`} type="number" min="10" step="10" value={stake} inputMode="numeric" onChange={e => setStake(+e.target.value)} /> points
        <button type="button" className="btn" disabled={busy} onClick={submit}>Valider mon prono</button>
      </div>
      {done && <Share path={`/avant-match/${m.id}`} text={`Mon prono sur ${m.race ? m.h : `${m.h} – ${m.a}`} : ${done}. Et toi ?`} image={`/api/og/${m.id}?prono=${encodeURIComponent(done)}`} />}
      <p className="note">{msg || (profile ? `Tu as ${profile.points} points.` : "")} {!session && enabled && <Link href="/pronos">Se connecter</Link>}</p>
    </div>
  );
}
