"use client";
import { createContext, useContext, useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";

// Consentement aux cookies publicitaires : rien n'est chargé chez Google tant que le visiteur n'a pas accepté.
// Pour la mise en ligne avec AdSense en Europe, Google exige en plus une plateforme de consentement certifiée :
// active « Confidentialité et messages » dans AdSense (gratuit), qui pourra remplacer cette bannière.
const Ctx = createContext({ ads: false });
export const useConsent = () => useContext(Ctx);
const KEY = "si-consent";
const SIX_MONTHS = 1000 * 60 * 60 * 24 * 182;

export default function ConsentProvider({ children }) {
  const [choice, setChoice] = useState(undefined); // undefined = pas encore lu, null = pas de choix
  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(KEY));
      setChoice(c && Date.now() - c.at < SIX_MONTHS ? c : null);
    } catch { setChoice(null); }
  }, []);
  const save = ads => {
    const c = { ads, at: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
    setChoice(c);
  };
  const reopen = () => setChoice(null);
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const ads = !!choice?.ads;

  return (
    <Ctx.Provider value={{ ads, reopen }}>
      {children}
      {ads && client && <Script async strategy="afterInteractive" crossOrigin="anonymous" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`} />}
      {choice === null && (
        <div className="consent" role="dialog" aria-labelledby="consent-t">
          <p id="consent-t"><b>Cookies et publicité</b></p>
          <p>Sport Instant est gratuit grâce à la publicité. Avec ton accord, nos partenaires (Google) utilisent des cookies pour afficher et mesurer des publicités, parfois personnalisées. Tu peux refuser : le site fonctionne de la même façon. <Link href="/legal/cookies">En savoir plus</Link></p>
          <div className="cbtn">
            <button type="button" className="btn" onClick={() => save(false)}>Tout refuser</button>
            <button type="button" className="btn" onClick={() => save(true)}>Tout accepter</button>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function ManageCookies() {
  const { reopen } = useConsent();
  return <button type="button" className="linkbtn" onClick={reopen}>Gérer les cookies</button>;
}
