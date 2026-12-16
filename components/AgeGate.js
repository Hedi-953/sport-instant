"use client";
import { useApp } from "./Providers";

// Les cotes ne s'affichent qu'aux personnes majeures (date de naissance du compte, ou confirmation sur l'appareil)
export default function AgeGate({ small }) {
  const { confirmAdult, profile } = useApp();
  const minor = !!profile?.birthdate; // compte avec date de naissance : moins de 18 ans, pas de bouton
  if (minor) return small ? null : <div className="gate"><p>Les cotes des opérateurs de paris ne sont pas affichées aux moins de 18 ans.</p></div>;
  if (small) return <div className="gate-s"><button type="button" className="age small" onClick={confirmAdult}>Voir les cotes · j'ai 18 ans ou plus</button></div>;
  return (
    <div className="gate">
      <p><b>Les cotes sont réservées aux personnes majeures.</b> Les paris sportifs sont interdits aux moins de 18 ans.</p>
      <button type="button" className="btn" onClick={confirmAdult}>J'ai 18 ans ou plus</button>
    </div>
  );
}
