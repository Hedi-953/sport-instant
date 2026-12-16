"use client";
import { useApp } from "./Providers";

// Les cotes ne s'affichent qu'après confirmation de l'âge (18+)
export default function AgeGate({ small }) {
  const { confirmAdult } = useApp();
  if (small) return <div className="gate-s"><button type="button" className="age small" onClick={confirmAdult}>Voir les cotes · j'ai 18 ans ou plus</button></div>;
  return (
    <div className="gate">
      <p><b>Les cotes sont réservées aux personnes majeures.</b> Les paris sportifs sont interdits aux moins de 18 ans.</p>
      <button type="button" className="btn" onClick={confirmAdult}>J'ai 18 ans ou plus</button>
    </div>
  );
}
