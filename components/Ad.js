"use client";
import { useEffect, useRef, useState } from "react";
import { useConsent } from "./Consent";
import { useApp } from "./Providers";

// Emplacement publicitaire. Tant que NEXT_PUBLIC_ADSENSE_CLIENT et le numéro d'emplacement
// ne sont pas renseignés, un cadre gris montre où la pub apparaîtra.
const SLOTS = {
  top: process.env.NEXT_PUBLIC_AD_SLOT_TOP,
  side: process.env.NEXT_PUBLIC_AD_SLOT_SIDE,
  side2: process.env.NEXT_PUBLIC_AD_SLOT_SIDE2,
  feed: process.env.NEXT_PUBLIC_AD_SLOT_FEED,
  anchor: process.env.NEXT_PUBLIC_AD_SLOT_ANCHOR,
};

export default function Ad({ place, title, text, className = "" }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const { ads } = useConsent();
  const { isPremium } = useApp();
  const slot = ads && !isPremium ? SLOTS[place] : undefined;
  const done = useRef(false);
  useEffect(() => {
    if (client && slot && !done.current) {
      done.current = true;
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
    }
  }, [client, slot]);

  if (isPremium) return null; // Premium : aucune publicité
  if (client && slot) {
    return <ins className={`adsbygoogle ${className}`} style={{ display: "block" }} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />;
  }
  return <div className={`ad ${className}`}><div><b>{title}</b>{text}</div></div>;
}

export function AnchorAd() {
  const [open, setOpen] = useState(true);
  const { isPremium } = useApp();
  if (!open || isPremium) return null;
  return (
    <div id="anchor">
      <Ad place="anchor" title="Publicité 320 × 50" text="Barre collante mobile" />
      <button id="closeAd" aria-label="Fermer la publicité" onClick={() => setOpen(false)}>✕</button>
    </div>
  );
}
