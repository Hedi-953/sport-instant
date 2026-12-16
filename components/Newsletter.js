"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "./Providers";

export default function Newsletter({ preview = true }) {
  const { pays, session } = useApp();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [msg, setMsg] = useState("");
  async function send(e) {
    e.preventDefault();
    const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email || session?.user?.email, country: pays, consent }) });
    const out = await r.json();
    setMsg(r.ok ? "C'est noté ! Tu recevras le programme chaque vendredi." : out.error);
  }
  return (
    <div className="nl">
      <div>
        <h3>Ton week-end sport, chaque vendredi</h3>
        <p>Le programme TV de ton pays, les affiches à ne pas rater et les meilleures cotes, dans ta boîte mail.{preview && <> <Link href="/newsletter">Voir un exemple →</Link></>}</p>
      </div>
      <form onSubmit={send}>
        <label htmlFor="nlmail" className="sr">Ton e-mail</label>
        <input id="nlmail" type="email" required={!session} placeholder={session?.user?.email || "ton@email.fr"} value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
        <button className="btn">Je m'inscris</button>
        <label className="chk"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> J'accepte de recevoir la newsletter. Désinscription en un clic à tout moment.</label>
        <p className="note" role="status">{msg}</p>
      </form>
    </div>
  );
}
