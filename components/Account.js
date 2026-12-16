"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { BK, PAYS } from "@/lib/config";
import { useApp } from "./Providers";
import PseudoField, { pseudoTaken } from "./PseudoField";
import { ageOf, MIN_PRONOS, MIN_ODDS, PSEUDO_RE } from "@/lib/age";

export function OperatorFields({ op, setOp }) {
  return (
    <fieldset>
      <legend>Associer ton compte de joueur (facultatif)</legend>
      <label htmlFor="op" className="note" style={{ width: "100%" }}>Tu as déjà un compte chez un opérateur de paris ?</label>
      <select id="op" value={op} onChange={e => setOp(+e.target.value)}>
        <option value={-1}>Pas de compte, ou je ne veux pas associer</option>
        {BK.map((b, i) => <option key={b} value={i}>{b}</option>)}
      </select>
      <p className="note" style={{ margin: 0 }}>On ne te demande jamais ton identifiant ni ton mot de passe chez l'opérateur. L'association sert seulement à t'envoyer sur ton compte quand tu cliques sur « Parier ».</p>
    </fieldset>
  );
}

// Connexion : compte avec mot de passe (inscription ou connexion), ou lien e-mail, ou Google
const strong = p => p.length >= 8 && /[a-zA-Z]/.test(p) && /\d/.test(p);
export function Login({ title, intro }) {
  const [mode, setMode] = useState("signup"); // signup | login | magic | forgot
  const [f, setF] = useState({ first: "", last: "", birth: "", pseudo: "", email: "", email2: "", pass: "", pass2: "" });
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const set = k => e => setF(x => ({ ...x, [k]: e.target.value }));
  const back = () => window.location.href.split("#")[0];
  const go = m => { setMode(m); setMsg(""); };

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    const email = f.email.trim().toLowerCase();
    if (mode === "signup") {
      if (!f.first.trim() || !f.last.trim()) return setMsg("Indique ton prénom et ton nom.");
      const age = ageOf(f.birth);
      if (age == null || age < 0 || age > 120) return setMsg("Indique ta date de naissance.");
      if (!PSEUDO_RE.test(f.pseudo)) return setMsg("Pseudo : 3 à 20 caractères, lettres, chiffres et # - _ seulement.");
      if (await pseudoTaken(f.pseudo)) return setMsg("Ce pseudo est déjà pris, choisis-en un autre.");
      if (email !== f.email2.trim().toLowerCase()) return setMsg("Les deux adresses e-mail ne sont pas identiques.");
      if (!strong(f.pass)) return setMsg("Mot de passe trop faible : au moins 8 caractères, avec des lettres et des chiffres.");
      if (f.pass !== f.pass2) return setMsg("Les deux mots de passe ne sont pas identiques.");
    }
    setBusy(true);
    let error, data;
    if (mode === "signup") ({ data, error } = await supabase.auth.signUp({ email, password: f.pass, options: { emailRedirectTo: back(), data: { first_name: f.first.trim(), last_name: f.last.trim(), birthdate: f.birth, pseudo: f.pseudo } } }));
    if (mode === "login") ({ error } = await supabase.auth.signInWithPassword({ email, password: f.pass }));
    if (mode === "magic") ({ error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: back() } }));
    if (mode === "forgot") ({ error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/compte` }));
    setBusy(false);
    if (error) {
      const t = error.message || "";
      return setMsg(/invalid login/i.test(t) ? "E-mail ou mot de passe incorrect."
        : /not confirmed/i.test(t) ? "Confirme d'abord ton adresse : clique sur le lien reçu par e-mail."
        : /already registered/i.test(t) ? "Un compte existe déjà avec cet e-mail. Connecte-toi."
        : /rate limit|too many/i.test(t) ? "Trop d'e-mails envoyés, réessaie dans quelques minutes."
        : "Ça n'a pas marché, vérifie les informations et réessaie.");
    }
    if (mode === "signup") setMsg(data?.session ? "" : "Compte créé ! Clique sur le lien de confirmation reçu par e-mail pour l'activer (regarde aussi dans les spams).");
    if (mode === "magic") setMsg("C'est envoyé ! Clique sur le lien reçu par e-mail pour te connecter.");
    if (mode === "forgot") setMsg("Si un compte existe avec cet e-mail, tu vas recevoir un lien pour choisir un nouveau mot de passe.");
  }
  async function google() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back() } });
    if (error) setMsg("La connexion avec Google n'est pas encore activée.");
  }
  const pw = (id, k, label, auto) => (
    <><label htmlFor={id} className="note lab">{label}</label>
      <input id={id} type={show ? "text" : "password"} required minLength={mode === "signup" ? 8 : undefined} autoComplete={auto} value={f[k]} onChange={set(k)} /></>
  );
  return (
    <div className="acc login">
      <h3>{title || (mode === "signup" ? "Crée ton compte gratuit" : mode === "forgot" ? "Mot de passe oublié" : "Connexion")}</h3>
      {mode === "signup" && <p>{intro || "1 000 points offerts pour les pronos, tes favoris sur tous tes appareils, et des ligues privées avec tes amis. Aucun argent n'est jamais en jeu."}</p>}
      <div className="tabs2" role="tablist">
        <button type="button" role="tab" aria-selected={mode === "signup"} aria-pressed={mode === "signup"} onClick={() => go("signup")}>Créer un compte</button>
        <button type="button" role="tab" aria-selected={mode !== "signup"} aria-pressed={mode !== "signup"} onClick={() => go("login")}>J'ai déjà un compte</button>
      </div>
      <form onSubmit={submit} className="lform">
        {mode === "signup" && <div className="two">
          <div><label htmlFor="first" className="note lab">Prénom</label><input id="first" required maxLength={40} autoComplete="given-name" value={f.first} onChange={set("first")} /></div>
          <div><label htmlFor="last" className="note lab">Nom</label><input id="last" required maxLength={40} autoComplete="family-name" value={f.last} onChange={set("last")} /></div>
        </div>}
        {mode === "signup" && <>
          <label htmlFor="birth" className="note lab">Date de naissance</label>
          <input id="birth" type="date" required max={new Date().toISOString().slice(0, 10)} min="1900-01-01" autoComplete="bday" value={f.birth} onChange={set("birth")} />
          {f.birth && ageOf(f.birth) < MIN_ODDS && <p className="agebox">{ageOf(f.birth) < MIN_PRONOS ? `Moins de ${MIN_PRONOS} ans : tu pourras suivre les matchs et tes favoris, mais pas faire de pronos ni rejoindre de ligue.` : `Moins de ${MIN_ODDS} ans : les cotes des opérateurs de paris ne te seront pas montrées.`}</p>}
          <PseudoField value={f.pseudo} onChange={v => setF(x => ({ ...x, pseudo: v }))} first={f.first} birth={f.birth} id="spseudo" />
        </>}
        <label htmlFor="email" className="note lab">E-mail</label>
        <input id="email" type="email" required autoComplete="email" value={f.email} onChange={set("email")} />
        {mode === "signup" && <><label htmlFor="email2" className="note lab">Confirme ton e-mail</label>
          <input id="email2" type="email" required autoComplete="off" value={f.email2} onChange={set("email2")} onPaste={e => e.preventDefault()} /></>}
        {(mode === "signup" || mode === "login") && pw("pass", "pass", mode === "signup" ? "Mot de passe (8 caractères minimum, lettres et chiffres)" : "Mot de passe", mode === "signup" ? "new-password" : "current-password")}
        {mode === "signup" && pw("pass2", "pass2", "Confirme ton mot de passe", "new-password")}
        {(mode === "signup" || mode === "login") && <label className="chk"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} /> Afficher le mot de passe</label>}
        <button className="btn" disabled={busy}>{mode === "signup" ? "Créer mon compte" : mode === "login" ? "Me connecter" : mode === "magic" ? "Recevoir mon lien" : "Recevoir le lien"}</button>
      </form>
      <p className="note" role="status">{msg}</p>
      <p className="alt-links">
        {mode === "login" && <button type="button" className="linkb" onClick={() => go("forgot")}>Mot de passe oublié ?</button>}
        {mode !== "magic" && <button type="button" className="linkb" onClick={() => go("magic")}>Recevoir un lien de connexion par e-mail (sans mot de passe)</button>}
      </p>
      <p className="note or">ou</p>
      <button type="button" className="btn google" onClick={google}><span aria-hidden="true">G</span> Continuer avec Google</button>
    </div>
  );
}

// Choisir un nouveau mot de passe (après « Mot de passe oublié », ou depuis « Mon compte »)
export function NewPassword({ onDone }) {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [msg, setMsg] = useState("");
  async function save(e) {
    e.preventDefault();
    if (!strong(p1)) return setMsg("Au moins 8 caractères, avec des lettres et des chiffres.");
    if (p1 !== p2) return setMsg("Les deux mots de passe ne sont pas identiques.");
    const { error } = await supabase.auth.updateUser({ password: p1 });
    if (error) return setMsg(/different/i.test(error.message) ? "Choisis un mot de passe différent de l'ancien." : "Ça n'a pas marché, réessaie.");
    setP1(""); setP2(""); setMsg("Mot de passe enregistré."); onDone?.();
  }
  return (
    <form onSubmit={save} className="lform">
      <label htmlFor="np1" className="note lab">Nouveau mot de passe</label>
      <input id="np1" type="password" required minLength={8} autoComplete="new-password" value={p1} onChange={e => setP1(e.target.value)} />
      <label htmlFor="np2" className="note lab">Confirme le nouveau mot de passe</label>
      <input id="np2" type="password" required minLength={8} autoComplete="new-password" value={p2} onChange={e => setP2(e.target.value)} />
      <button className="btn">Enregistrer le mot de passe</button>
      <p className="note" role="status">{msg}</p>
    </form>
  );
}

// Dernière étape de l'inscription (si elle n'a pas pu se faire automatiquement) : pseudo, date de naissance, pays, opérateur
export function CreateProfile() {
  const { session, refresh, pays, fav } = useApp();
  const meta = session.user.user_metadata || {};
  const [pseudo, setPseudo] = useState(meta.pseudo || "");
  const [birth, setBirth] = useState(meta.birthdate || "");
  const [country, setCountry] = useState(pays);
  const [op, setOp] = useState(-1);
  const [msg, setMsg] = useState("");
  const age = ageOf(birth);
  async function create(e) {
    e.preventDefault();
    if (age == null || age < 0 || age > 120) return setMsg("Indique ta date de naissance.");
    if (!PSEUDO_RE.test(pseudo)) return setMsg("Pseudo : 3 à 20 caractères, lettres, chiffres et # - _ seulement.");
    const { error } = await supabase.from("profiles").insert({ id: session.user.id, pseudo, country, birthdate: birth, operator: age >= MIN_ODDS ? op : -1, favs: fav });
    if (error) {
      const t = `${error.message} ${error.details || ""}`;
      if (error.code === "23505" && /pkey|\(id\)/.test(t)) return refresh(); // le profil existe déjà : on l'affiche
      if (error.code === "23505") return setMsg("Ce pseudo est déjà pris, choisis-en un autre.");
      if (error.code === "23514") return setMsg("Pseudo : 3 à 20 caractères, lettres, chiffres et # - _ seulement.");
      return setMsg("Ça n'a pas marché, réessaie dans un instant.");
    }
    refresh();
  }
  return (
    <div className="acc">
      <h3>Dernière étape</h3>
      <form onSubmit={create} className="lform">
        <label htmlFor="birth" className="note lab">Date de naissance</label>
        <input id="birth" type="date" required max={new Date().toISOString().slice(0, 10)} min="1900-01-01" autoComplete="bday" value={birth} onChange={e => setBirth(e.target.value)} />
        <PseudoField value={pseudo} onChange={setPseudo} first={meta.first_name || meta.full_name || meta.name || ""} birth={birth} />
        <label htmlFor="country" className="note lab">Ton pays (pour les chaînes TV et les cotes)</label>
        <select id="country" value={country} onChange={e => setCountry(e.target.value)}>{Object.entries(PAYS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        {age >= MIN_ODDS && <OperatorFields op={op} setOp={setOp} />}
        <button className="btn">Créer mon compte</button>
      </form>
      <p className="note" role="status">{msg}</p>
    </div>
  );
}

// Compte créé avant qu'on demande la date de naissance
export function BirthdateForm() {
  const { refresh } = useApp();
  const [birth, setBirth] = useState("");
  const [msg, setMsg] = useState("");
  async function save(e) {
    e.preventDefault();
    const a = ageOf(birth);
    if (a == null || a < 0 || a > 120) return setMsg("Date invalide.");
    const { error } = await supabase.rpc("set_birthdate", { p_date: birth });
    if (error) return setMsg("Ça n'a pas marché, réessaie.");
    refresh();
  }
  return (
    <form onSubmit={save} className="lform agebox">
      <b>Indique ta date de naissance</b>
      <span className="note">Elle est demandée à tous les membres : pronos dès 15 ans, cotes dès 18 ans. Elle ne pourra plus être modifiée.</span>
      <input type="date" required aria-label="Date de naissance" max={new Date().toISOString().slice(0, 10)} min="1900-01-01" value={birth} onChange={e => setBirth(e.target.value)} />
      <button className="btn">Enregistrer</button>
      <p className="note" role="status">{msg}</p>
    </form>
  );
}
