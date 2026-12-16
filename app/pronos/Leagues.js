"use client";
import { useEffect, useState } from "react";

// Ligues privées : créer, rejoindre avec un code, classement de chaque ligue
export default function Leagues({ session, profile, onLoad }) {
  const [leagues, setLeagues] = useState([]);
  const [cur, setCur] = useState(0);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const auth = { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` };

  async function load(select) {
    const r = await fetch("/api/league", { headers: auth });
    const out = await r.json();
    if (!r.ok) return setMsg(out.error);
    setLeagues(out.leagues); onLoad?.(out.leagues);
    if (select != null) setCur(Math.max(0, out.leagues.findIndex(select)));
  }
  useEffect(() => { load(); }, [profile?.points]); // eslint-disable-line react-hooks/exhaustive-deps

  async function act(body, ok) {
    const r = await fetch("/api/league", { method: "POST", headers: auth, body: JSON.stringify(body) });
    const out = await r.json();
    if (!r.ok) return setMsg(out.error);
    setMsg(ok(out)); setName(""); setCode("");
    await load(body.action === "create" ? l => l.code === out.code : body.action === "join" ? l => l.code === body.code.trim().toUpperCase() : null);
  }
  async function invite(l) {
    const t = `Rejoins ma ligue « ${l.name} » sur Sport Instant avec le code ${l.code} : ${window.location.origin}/pronos`;
    try { await navigator.clipboard.writeText(t); setMsg("Invitation copiée, colle-la dans WhatsApp ou par SMS."); } catch { setMsg(t); }
  }
  const l = leagues[cur];
  return (
    <div className="tbl" style={{ marginTop: 20 }}>
      <h3>Ligues privées</h3>
      {l ? <>
        <div className="lg"><label htmlFor="league" className="sr">Ligue affichée</label>
          <select id="league" value={cur} onChange={e => setCur(+e.target.value)}>{leagues.map((x, i) => <option key={x.id} value={i}>{x.name} ({x.members.length} membres)</option>)}</select></div>
        <p className="note">Code d'invitation : <span className="code">{l.code}</span></p>
        <table><tbody>{l.members.map((m, i) => <tr key={m.id} className={m.id === profile.id ? "me" : ""}><td>{i + 1}. {m.pseudo}{m.premium && <span className="prem" title="Premium"> ⭐</span>}{m.id === profile.id ? " (toi)" : ""}</td><td>{m.points.toLocaleString("fr-FR")} pts</td></tr>)}</tbody></table>
        {l.members.length < 2 && <p className="note">Tu es seul pour l'instant : partage le code à tes amis.</p>}
        <button type="button" className="ghost" onClick={() => invite(l)}>Inviter des amis</button>{" "}
        <button type="button" className="ghost" onClick={() => act({ action: "leave", id: l.id }, () => "Tu as quitté la ligue.").then(() => setCur(0))}>Quitter</button>
      </> : <p className="note">Crée une ligue pour ton groupe d'amis, ton bureau ou ton club, ou rejoins-en une avec un code.</p>}
      <form className="lg" onSubmit={e => { e.preventDefault(); act({ action: "create", name }, o => `Ligue créée ! Code à partager : ${o.code}`); }}>
        <label htmlFor="lname" className="sr">Nom de la nouvelle ligue</label>
        <input id="lname" value={name} onChange={e => setName(e.target.value)} minLength={2} maxLength={30} placeholder="Nom de ta ligue" required />
        <button className="btn">Créer</button>
      </form>
      <form className="lg" onSubmit={e => { e.preventDefault(); act({ action: "join", code }, o => `Bienvenue dans « ${o.name} » !`); }}>
        <label htmlFor="lcode" className="sr">Code d'une ligue</label>
        <input id="lcode" value={code} onChange={e => setCode(e.target.value)} maxLength={8} placeholder="Code, ex. L4K2P9" required />
        <button className="btn">Rejoindre</button>
      </form>
      <p className="note" role="status">{msg}</p>
    </div>
  );
}
