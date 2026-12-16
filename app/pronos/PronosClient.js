"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { BK } from "@/lib/config";
import { useApp } from "@/components/Providers";
import Leagues from "./Leagues";
import Badges, { computeBadges } from "./Badges";

function OperatorFields({ op, setOp, adult, setAdult }) {
  return (
    <fieldset>
      <legend>Associer ton compte de joueur (facultatif)</legend>
      <label htmlFor="op" className="note" style={{ width: "100%" }}>Tu as déjà un compte chez un opérateur de paris ?</label>
      <select id="op" value={op} onChange={e => setOp(+e.target.value)}>
        <option value={-1}>Pas de compte, ou je ne veux pas associer</option>
        {BK.map((b, i) => <option key={b} value={i}>{b}</option>)}
      </select>
      <label className="chk"><input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} /> J'ai 18 ans ou plus</label>
      <p className="note" style={{ margin: 0 }}>On ne te demande jamais ton identifiant ni ton mot de passe chez l'opérateur. L'association sert seulement à t'envoyer sur ton compte quand tu cliques sur « Parier ».</p>
    </fieldset>
  );
}

export default function PronosClient() {
  const { session, profile, refresh, enabled } = useApp();
  const [email, setEmail] = useState("");
  const [pseudo, setPseudo] = useState("");
  const [op, setOp] = useState(-1);
  const [adult, setAdult] = useState(false);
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
    const { data: p } = await supabase.from("profiles").select("id,pseudo,points").in("id", ids).order("points", { ascending: false });
    setBoard(p || []);
  }
  useEffect(() => { loadAll(); }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!enabled) return <div className="acc"><h3>Bientôt disponible</h3><p>Les comptes s'activent dès que Supabase est configuré (voir le guide de mise en ligne).</p></div>;

  if (!session) {
    async function login(e) {
      e.preventDefault();
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.href } });
      setMsg(error ? "Impossible d'envoyer l'e-mail, vérifie l'adresse." : "C'est envoyé ! Clique sur le lien reçu par e-mail pour te connecter.");
    }
    return (
      <div className="acc">
        <h3>Crée ton compte gratuit</h3>
        <p>1 000 points offerts. Parie-les sur les matchs, gagne des points quand ton prono est bon, et compare-toi à tes amis. Aucun argent n'est jamais en jeu.</p>
        <form onSubmit={login}>
          <label htmlFor="email" className="note" style={{ width: "100%" }}>Ton e-mail (on t'envoie un lien de connexion, sans mot de passe)</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
          <button className="btn">Recevoir mon lien</button>
        </form>
        <p className="note">{msg}</p>
      </div>
    );
  }

  const checkOp = () => (op >= 0 && !adult ? (setMsg("Coche « J'ai 18 ans ou plus » pour associer un compte de paris."), false) : true);

  if (!profile) {
    async function create(e) {
      e.preventDefault();
      if (!checkOp()) return;
      const { error } = await supabase.from("profiles").insert({ id: session.user.id, pseudo: pseudo.trim(), operator: op, adult });
      if (error) return setMsg("Ce pseudo ne convient pas (2 à 20 caractères).");
      refresh();
    }
    return (
      <div className="acc">
        <h3>Dernière étape</h3>
        <form onSubmit={create}>
          <label htmlFor="pseudo" className="note" style={{ width: "100%" }}>Ton pseudo</label>
          <input id="pseudo" required minLength={2} maxLength={20} value={pseudo} onChange={e => setPseudo(e.target.value)} autoComplete="nickname" />
          <OperatorFields {...{ op, setOp, adult, setAdult }} />
          <button className="btn">Créer mon compte</button>
        </form>
        <p className="note">{msg}</p>
      </div>
    );
  }

  async function link(e) {
    e.preventDefault();
    if (!checkOp()) return;
    await supabase.from("profiles").update({ operator: op, adult: adult || profile.adult }).eq("id", profile.id);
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
          : <form onSubmit={link}><OperatorFields {...{ op, setOp, adult, setAdult }} /><button className="btn">Associer</button></form>}
        <p className="note">{msg}</p>
        <button type="button" className="ghost" onClick={() => supabase.auth.signOut()}>Se déconnecter</button>
      </div>
      <Badges list={badges} />
      </div>
      <div className="tbl">
        <h3>Classement de ta bande</h3>
        <table><tbody>{board.map((f, i) => <tr key={f.id} className={f.id === profile.id ? "me" : ""}><td>{i + 1}. {f.pseudo}{f.id === profile.id ? " (toi)" : ""}</td><td>{f.points.toLocaleString("fr-FR")} pts</td></tr>)}</tbody></table>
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
