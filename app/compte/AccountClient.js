"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { PAYS } from "@/lib/config";
import { useApp } from "@/components/Providers";
import { Login, CreateProfile } from "@/components/Account";

export default function AccountClient() {
  const { session, profile, enabled, pays, setPays, saveProfile, fav, toggleFav, confirmAdult, isPremium } = useApp();
  const [pseudo, setPseudo] = useState("");
  const [msg, setMsg] = useState("");
  const [sure, setSure] = useState("");

  if (!enabled) return <div className="acc"><h3>Bientôt disponible</h3><p>Les comptes s'activent dès que Supabase est configuré (voir le guide de mise en ligne).</p></div>;
  if (!session) return <Login title="Connexion" intro="Connecte-toi pour retrouver tes favoris, tes pronos et tes ligues sur tous tes appareils." />;
  if (!profile) return <CreateProfile />;

  async function rename(e) {
    e.preventDefault();
    const { error } = await supabase.from("profiles").update({ pseudo: pseudo.trim() }).eq("id", profile.id);
    setMsg(error ? (error.code === "23505" ? "Ce pseudo est déjà pris." : "Ce pseudo ne convient pas (2 à 20 caractères).") : "Pseudo enregistré.");
    if (!error) { saveProfile({ pseudo: pseudo.trim() }); setPseudo(""); }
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
        <p className="note">Connecté avec {session.user.email}</p>
        <form onSubmit={rename}>
          <label htmlFor="np" className="note" style={{ width: "100%" }}>Changer de pseudo</label>
          <input id="np" minLength={2} maxLength={20} required value={pseudo} onChange={e => setPseudo(e.target.value)} placeholder={profile.pseudo} />
          <button className="btn">Enregistrer</button>
        </form>
        <label htmlFor="cp" className="note" style={{ width: "100%", marginTop: 14, display: "block" }}>Mon pays</label>
        <select id="cp" value={pays} onChange={e => setPays(e.target.value)}>{Object.entries(PAYS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <p>{profile.adult ? "✓ Majeur (18 ans ou plus) : les cotes sont affichées." : <>Cotes masquées. <button type="button" className="ghost" onClick={confirmAdult}>J'ai 18 ans ou plus</button></>}</p>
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
