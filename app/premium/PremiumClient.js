"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/Providers";

// Prix d'exemple, à fixer avant l'ouverture
const PLANS = [
  { id: "mois", name: "Mensuel", price: "2,99 €", per: "par mois", note: "Sans engagement" },
  { id: "an", name: "Annuel", price: "24,99 €", per: "par an", note: "2 mois offerts", best: true },
];
const PERKS = [
  ["🚫", "Zéro publicité", "Aucune bannière, aucune pub collante, sur tous tes appareils.", true],
  ["⭐", "Badge Premium", "Visible dans les classements de tes ligues.", true],
  ["📊", "Avantage à définir", "Emplacement réservé pour une prochaine fonctionnalité.", false],
  ["🔔", "Avantage à définir", "Emplacement réservé pour une prochaine fonctionnalité.", false],
];

export default function PremiumClient() {
  const { session, profile, isPremium, refresh, enabled } = useApp();
  const [msg, setMsg] = useState("");
  async function call(method, body) {
    const r = await fetch("/api/premium", { method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: body ? JSON.stringify(body) : undefined });
    const out = await r.json();
    if (!r.ok) return setMsg(out.error);
    setMsg(method === "POST" ? "Premium activé ! Les publicités ont disparu." : "Premium arrêté.");
    refresh();
  }
  const until = profile?.premium_until ? new Date(profile.premium_until).toLocaleDateString("fr-FR") : "";
  return (
    <>
      <div className="perks">{PERKS.map(([e, t, d, on], i) => <div key={i} className={`perk ${on ? "" : "soon"}`}><span aria-hidden="true">{e}</span><b>{t}</b><p>{d}</p>{!on && <small>Bientôt</small>}</div>)}</div>
      {isPremium ? (
        <div className="acc" style={{ marginTop: 24 }}>
          <h3>Tu es Premium ⭐</h3>
          <p>Ton abonnement court jusqu'au {until}. Les publicités sont masquées.</p>
          <button type="button" className="ghost" onClick={() => call("DELETE")}>Arrêter mon abonnement (test)</button>
          <p className="note" role="status">{msg}</p>
        </div>
      ) : (
        <>
          <div className="plans">{PLANS.map(p => (
            <div key={p.id} className={`plan ${p.best ? "best" : ""}`}>
              {p.best && <span className="tagp">Le plus avantageux</span>}
              <h3>{p.name}</h3><div className="price">{p.price}</div><p className="note">{p.per} · {p.note}</p>
              {!enabled ? <p className="note">Disponible dès que les comptes sont branchés.</p>
                : session && profile ? <button type="button" className="btn" onClick={() => call("POST", { plan: p.id })}>Activer (paiement fictif)</button>
                : <Link className="btn" href="/compte">Créer un compte d'abord</Link>}
            </div>))}
          </div>
          <p className="note" role="status">{msg}</p>
          <p className="note">Mode test : aucun paiement n'est demandé, l'activation est immédiate. Les prix sont des exemples. Le vrai paiement (carte bancaire, Apple Pay, Google Pay) sera branché avant l'ouverture du site.</p>
        </>
      )}
    </>
  );
}
