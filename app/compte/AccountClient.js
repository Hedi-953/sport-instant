"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { PAYS } from "@/lib/config";
import { useApp } from "@/components/Providers";
import { Login, CreateProfile, NewPassword, BirthdateForm } from "@/components/Account";
import PseudoField from "@/components/PseudoField";
import { PSEUDO_RE, MIN_PRONOS } from "@/lib/age";

export default function AccountClient() {
  const { session, profile, enabled, pays, setPays, saveProfile, fav, toggleFav, confirmAdult, isPremium, recovery, setRecovery, isAdult, age } = useApp();
  const [pseudo, setPseudo] = useState("");
  const [msg, setMsg] = useState("");
  const [sure, setSure] = useState("");
  const meta = session?.user?.user_metadata || {};
  const [first, setFirst] = useState(meta.first_name || "");
  const [last, setLast] = useState(meta.last_name || "");
  const [pw, setPw] = useState(false);
  useEffect(() => { setFirst(meta.first_name || ""); setLast(meta.last_name || ""); }, [meta.first_name, meta.last_name]);

  if (!enabled) return <div className="acc"><h3>Bientôt disponible</h3><p>Les comptes s'activent dès que Supabase est configuré (voir le guide de mise en ligne).</p></div>;
  if (!session) return <Login />;
  if (recovery) return <div className="acc"><h3>Choisis un nouveau mot de passe</h3><NewPassword onDone={() => setRecovery(false)} /></div>;
  if (!profile) return <CreateProfile />;

  async function rename(e) {
    e.preventDefault();
    if (!PSEUDO_RE.test(pseudo)) return setMsg("Pseudo : 3 à 20 caractères, lettres, chiffres et # - _ seulement.");
    const { error } = await supabase.from("profiles").update({ pseudo: pseudo.trim() }).eq("id", profile.id);
    setMsg(error ? (error.code === "23505" ? "Ce pseudo est déjà pris." : "Ce pseudo ne convient pas (2 à 20 caractères).") : "Pseudo enregistré.");
    if (!error) { saveProfile({ pseudo: pseudo.trim() }); setPseudo(""); }
  }
  async function saveName(e) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ data: { first_name: first.trim(), last_name: last.trim() } });
    setMsg(error ? "Ça n'a pas marché, réessaie." : "Nom et prénom enregistrés.");
  }
  async function remove() {
    const res = await fetch("/api/account", { method: "DELETE", headers: { Authorization: `Bearer ${session.access_token}` } });
    const out = await res.json();
    if (!res.ok) return setMsg(out.error);
    try { localStorage.removeItem("si-fav"); } catch {}
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <div className="pgrid">
      <div className="acc">
        <h3>Salut {profile.pseudo}</h3>
        <p className="note">{[meta.first_name, meta.last_name].filter(Boolean).join(" ")}{meta.first_name ? " · " : ""}{session.user.email}</p>
        <form onSubmit={saveName} className="two">
          <div><label htmlFor="fn" className="note lab">Prénom</label><input id="fn" required maxLength={40} value={first} onChange={e => setFirst(e.target.value)} autoComplete="given-name" /></div>
          <div><label htmlFor="ln" className="note lab">Nom</label><input id="ln" required maxLength={40} value={last} onChange={e => setLast(e.target.value)} autoComplete="family-name" /></div>
          <button className="btn" style={{ alignSelf: "end" }}>Enregistrer</button>
        </form>
        <p>{pw ? <NewPassword onDone={() => setPw(false)} /> : <button type="button" className="ghost" onClick={() => setPw(true)}>Changer mon mot de passe</button>}</p>
        <form onSubmit={rename}>
          <PseudoField id="np" value={pseudo} onChange={setPseudo} first={meta.first_name || profile.pseudo} birth={profile.birthdate} current={profile.pseudo} />
          <button className="btn">Changer de pseudo</button>
        </form>
        <label htmlFor="cp" className="note" style={{ width: "100%", marginTop: 14, display: "block" }}>Mon pays</label>
        <select id="cp" value={pays} onChange={e => setPays(e.target.value)}>{Object.entries(PAYS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        {profile.birthdate
          ? <p className="note">Né(e) le {new Date(profile.birthdate + "T12:00:00").toLocaleDateString("fr-FR")} · {isAdult ? "cotes affichées" : age >= MIN_PRONOS ? "cotes masquées (moins de 18 ans)" : "pronos et cotes indisponibles (moins de 15 ans)"}</p>
          : <BirthdateForm />}
        <p>{isPremium ? <>⭐ <b>Premium</b> jusqu'au {new Date(profile.premium_until).toLocaleDateString("fr-FR")}. <Link href="/premium">Gérer</Link></> : <Link href="/premium">Passer Premium, sans pub →</Link>}</p>
        <p><Link href="/newsletter">Newsletter du week-end →</Link></p>
        <p className="note" role="status">{msg}</p>
        <button type="button" className="ghost" onClick={() => supabase.auth.signOut()}>Se déconnecter</button>
      </div>
      <div>
        <div className="tbl">
          <h3>Mes favoris</h3>
          <p className="note">Synchronisés sur tous tes appareils.</p>
          {fav.t.length || fav.s.length ? (
            <div className="sp">
              {fav.s.map(s => <button key={s} type="button" aria-pressed="true" onClick={() => toggleFav("s", s)}>★ {s} ✕</button>)}
              {fav.t.map(t => <button key={t} type="button" aria-pressed="true" onClick={() => toggleFav("t", t)}>★ {t} ✕</button>)}
            </div>
          ) : <p>Aucun favori. Touche l'étoile ☆ à côté d'une équipe sur la <Link href="/#matchs">liste des matchs</Link>.</p>}
          <p><Link href="/pronos">Mes pronos et mes ligues →</Link></p>
        </div>
        <div className="tbl danger" style={{ marginTop: 20 }}>
          <h3>Supprimer mon compte</h3>
          <p>Ton profil, tes pronos, tes amis et les ligues que tu as créées sont effacés définitivement. On ne peut pas revenir en arrière.</p>
          <label htmlFor="sure" className="note" style={{ width: "100%" }}>Pour confirmer, écris SUPPRIMER</label>
          <div className="lg"><input id="sure" value={sure} onChange={e => setSure(e.target.value)} autoComplete="off" />
            <button type="button" className="btn del" disabled={sure.trim().toUpperCase() !== "SUPPRIMER"} onClick={remove}>Supprimer définitivement</button></div>
        </div>
      </div>
    </div>
  );
}
