"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { BK } from "@/lib/config";
import { useApp } from "@/components/Providers";
import { Login, CreateProfile, OperatorFields, BirthdateForm } from "@/components/Account";
import Leagues from "./Leagues";
import Badges, { computeBadges } from "./Badges";

export default function PronosClient() {
  const { session, profile, refresh, enabled, canPronos, isAdult } = useApp();
    const [op, setOp] = useState(-1);
  const [msg, setMsg] = useState("");
  const [bets, setBets] = useState([]);
  const [board, setBoard] = useState([]);
  const [code, setCode] = useState("");
  const [allBets, setAllBets] = useState([]);
  const [leagues, setLeagues] = useState([]);

  async function loadAll() {
    if (!profile) return;
    const { data: b } = await supabase.from("bets").select("*").order("created_at", { ascending: false }).limit(20);
    setBets(b || []);
    const { data: all } = await supabase.from("bets").select("result,odd,created_at");
    setAllBets(all || []);
    const { data: f } = await supabase.from("friendships").select("friend_id");
    const ids = [profile.id, ...(f || []).map(x => x.friend_id)];
    const { data: p } = await supabase.from("profiles").select("id,pseudo,points,premium_until").in("id", ids).order("points", { ascending: false });
    setBoard(p || []);
  }
  useEffect(() => { loadAll(); }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!enabled) return <div className="acc"><h3>Bientôt disponible</h3><p>Les comptes s'activent dès que Supabase est configuré (voir le guide de mise en ligne).</p></div>;

  if (!session) return <Login />;
  if (!profile) return <CreateProfile />;
  if (!profile.birthdate) return <div className="acc"><h3>Salut {profile.pseudo}</h3><BirthdateForm /></div>;
  if (!canPronos) return <div className="acc"><h3>Salut {profile.pseudo}</h3><p>Les pronos entre amis et les ligues sont réservés aux membres de 15 ans et plus. En attendant, tu peux suivre tes équipes favorites, les scores en direct et les classements.</p><p><Link href="/#favoris">Mes favoris →</Link></p></div>;

  const checkOp = () => (op >= 0 && !isAdult ? (setMsg("Il faut avoir 18 ans ou plus pour associer un compte de paris."), false) : true);

  async function link(e) {
    e.preventDefault();
    if (!checkOp()) return;
    await supabase.from("profiles").update({ operator: op }).eq("id", profile.id);
    setMsg(""); refresh();
  }
  async function addFriend(e) {
    e.preventDefault();
    const res = await fetch("/api/friend", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ code }) });
    const out = await res.json();
    setMsg(res.ok ? `${out.pseudo} fait maintenant partie de ta bande !` : out.error);
    if (res.ok) { setCode(""); loadAll(); }
  }
  async function invite() {
    const t = `Rejoins ma bande sur Sport Instant avec le code ${profile.invite_code} : ${window.location.origin}/pronos`;
    try { await navigator.clipboard.writeText(t); setMsg("Invitation copiée, envoie-la à tes amis !"); } catch { setMsg(t); }
  }

  const first = list => list.length > 1 && list[0].id === profile.id;
  const top = first(board) || leagues.some(l => first(l.members));
  const badges = computeBadges({ bets: allBets, top, inLeague: leagues.length > 0 });

  return (
    <div className="pgrid">
      <div>
      <div className="acc">
        <h3>Salut {profile.pseudo}</h3>
        <div className="pts">{profile.points.toLocaleString("fr-FR")}</div><p className="note">points disponibles</p>
        {bets.length ? (
          <ul>{bets.map(b => (
            <li key={b.id}><span><Link href={`/match/${b.match_id}`}>{b.label}</Link> à {Number(b.odd).toFixed(2)}</span>
              <span className={b.result === 1 ? "win" : b.result === 2 ? "lose" : ""}>{b.result === 1 ? `+${Math.round(b.stake * b.odd)} pts` : b.result === 2 ? `−${b.stake} pts` : `${b.stake} pts en jeu`}</span></li>))}
          </ul>
        ) : <p>Ouvre un match à venir ou en direct pour faire ton premier prono. <Link href="/#matchs">Voir les matchs</Link></p>}
        {profile.operator >= 0
          ? <p>Compte joueur associé : <b>{BK[profile.operator]}</b> <button type="button" className="ghost" onClick={async () => { await supabase.from("profiles").update({ operator: -1 }).eq("id", profile.id); refresh(); }}>Dissocier</button></p>
          : !isAdult ? null : <form onSubmit={link}><OperatorFields op={op} setOp={setOp} /><button className="btn">Associer</button></form>}
        <p className="note">{msg}</p>
        <p><Link href="/compte">Mon compte et réglages →</Link></p>
      </div>
      <Badges list={badges} />
      </div>
      <div className="tbl">
        <h3>Classement de ta bande</h3>
        <table><tbody>{board.map((f, i) => <tr key={f.id} className={f.id === profile.id ? "me" : ""}><td>{i + 1}. {f.pseudo}{f.premium_until && new Date(f.premium_until) > new Date() && <span className="prem" title="Premium"> ⭐</span>}{f.id === profile.id ? " (toi)" : ""}</td><td>{f.points.toLocaleString("fr-FR")} pts</td></tr>)}</tbody></table>
        <button type="button" className="ghost" onClick={invite}>Inviter un ami (code {profile.invite_code})</button>
        <form onSubmit={addFriend} className="stake">
          <label htmlFor="code">Code d'un ami</label>
          <input id="code" value={code} onChange={e => setCode(e.target.value)} maxLength={6} />
          <button className="btn">Ajouter</button>
        </form>
        <Leagues session={session} profile={profile} onLoad={setLeagues} />
      </div>
    </div>
  );
}
