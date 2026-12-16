"use client";
import { useEffect, useState } from "react";

// Bouton « Installer l'appli » : utilise l'installation du navigateur quand elle existe (Android, Chrome, Edge),
// sinon explique la marche à suivre (iPhone : Partager > Sur l'écran d'accueil).
export default function InstallApp() {
  const [evt, setEvt] = useState(null);
  const [done, setDone] = useState(false);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) setDone(true);
    const h = e => { e.preventDefault(); setEvt(e); };
    window.addEventListener("beforeinstallprompt", h);
    window.addEventListener("appinstalled", () => setDone(true));
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  if (done) return null;
  async function install() {
    if (evt) { evt.prompt(); const r = await evt.userChoice; if (r.outcome === "accepted") setDone(true); setEvt(null); }
    else setHelp(true);
  }
  return (
    <div className="inst">
      <div className="ico" aria-hidden="true">SI</div>
      <p><b>Installe Sport Instant sur ton téléphone.</b> Une icône sur l'écran d'accueil, plein écran, comme une vraie appli.</p>
      <button type="button" className="btn" onClick={install}>Installer l'appli</button>
      {help && <p style={{ flexBasis: "100%" }}><b>iPhone</b> : bouton Partager, puis « Sur l'écran d'accueil ». <b>Android</b> : menu ⋮, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».</p>}
    </div>
  );
}
