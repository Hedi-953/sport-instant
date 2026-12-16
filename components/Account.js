"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { BK, PAYS } from "@/lib/config";
import { useApp } from "./Providers";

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

// Connexion sans mot de passe : lien envoyé par e-mail, ou compte Google
export function Login({ title = "Crée ton compte gratuit", intro }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const back = () => window.location.href.split("#")[0];
  async function magic(e) {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: back() } });
    setMsg(error ? "Impossible d'envoyer l'e-mail, vérifie l'adresse." : "C'est envoyé ! Clique sur le lien reçu par e-mail pour te connecter.");
  }
  async function google() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back() } });
    if (error) setMsg("La connexion avec Google n'est pas encore activée. Utilise ton e-mail.");
  }
  return (
    <div className="acc">
      <h3>{title}</h3>
      <p>{intro || "1 000 points offerts pour les pronos, tes favoris sur tous tes appareils, et des ligues privées avec tes amis. Aucun argent n'est jamais en jeu."}</p>
      <button type="button" className="btn google" onClick={google}><span aria-hidden="true">G</span> Continuer avec Google</button>
      <p className="note or">ou</p>
      <form onSubmit={magic}>
        <label htmlFor="email" className="note" style={{ width: "100%" }}>Ton e-mail (on t'envoie un lien de connexion, sans mot de passe)</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
        <button className="btn">Recevoir mon lien</button>
      </form>
      <p className="note" role="status">{msg}</p>
    </div>
  );
}

// Dernière étape de l'inscription : pseudo, pays, 18+, opérateur
export function CreateProfile() {
  const { session, refresh, pays, fav } = useApp();
  const [pseudo, setPseudo] = useState("");
  const [country, setCountry] = useState(pays);
  const [adult, setAdult] = useState(false);
  const [op, setOp] = useState(-1);
  const [msg, setMsg] = useState("");
  async function create(e) {
    e.preventDefault();
    if (op >= 0 && !adult) return setMsg("Coche « J'ai 18 ans ou plus » pour associer un compte de paris.");
    const { error } = await supabase.from("profiles").insert({ id: session.user.id, pseudo: pseudo.trim(), country, adult, operator: adult ? op : -1, favs: fav });
    if (error) return setMsg(error.code === "23505" ? "Ce pseudo est déjà pris." : "Ce pseudo ne convient pas (2 à 20 caractères).");
    refresh();
  }
  return (
    <div className="acc">
      <h3>Dernière étape</h3>
      <form onSubmit={create}>
        <label htmlFor="pseudo" className="note" style={{ width: "100%" }}>Ton pseudo (visible par tes amis)</label>
        <input id="pseudo" required minLength={2} maxLength={20} value={pseudo} onChange={e => setPseudo(e.target.value)} autoComplete="nickname" />
        <label htmlFor="country" className="note" style={{ width: "100%" }}>Ton pays (pour les chaînes TV et les cotes)</label>
        <select id="country" value={country} onChange={e => setCountry(e.target.value)}>{Object.entries(PAYS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <label className="chk"><input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} /> J'ai 18 ans ou plus (obligatoire pour voir les cotes des opérateurs)</label>
        {adult && <OperatorFields op={op} setOp={setOp} />}
        <button className="btn">Créer mon compte</button>
      </form>
      <p className="note" role="status">{msg}</p>
    </div>
  );
}
