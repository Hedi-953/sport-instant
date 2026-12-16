"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";

const LiveCtx = createContext(null);
export const useLive = () => useContext(LiveCtx);

// Garde les matchs à jour sans recharger la page : toutes les 30 s s'il y a un match en cours,
// seulement quand l'onglet est visible (économise la batterie et les appels à l'API).
export default function LiveProvider({ initial, children }) {
  const [matches, setMatches] = useState(initial);
  const [at, setAt] = useState(() => Date.now());
  const [changed, setChanged] = useState({});
  const prev = useRef(initial);

  useEffect(() => {
    let stop = false;
    let n = 0;
    async function poll() {
      n++;
      if (document.hidden) return;
      const live = prev.current.some(m => m.st === "live");
      const odds = prev.current.some(m => m.o && m.st === "next");
      // En direct : toutes les 30 s. Sinon, s'il y a des cotes à suivre : toutes les 2 min.
      if (!live && !(odds && n % 4 === 0)) return;
      try {
        const r = await fetch("/api/live", { cache: "no-store" });
        if (!r.ok || stop) return;
        const { matches: next } = await r.json();
        const old = Object.fromEntries(prev.current.map(m => [m.id, m]));
        const ch = {};
        for (const m of next) { const o = old[m.id]; if (o && o.sh != null && (o.sh !== m.sh || o.sa !== m.sa)) ch[m.id] = Date.now(); }
        prev.current = next;
        setMatches(next); setAt(Date.now()); if (Object.keys(ch).length) setChanged(c => ({ ...c, ...ch }));
      } catch {}
    }
    const id = setInterval(poll, 30000);
    const vis = () => !document.hidden && poll();
    document.addEventListener("visibilitychange", vis);
    return () => { stop = true; clearInterval(id); document.removeEventListener("visibilitychange", vis); };
  }, []);

  return <LiveCtx.Provider value={{ matches, at, changed }}>{children}</LiveCtx.Provider>;
}

export function Updated() {
  const { matches, at } = useLive();
  const [, tick] = useState(0);
  useEffect(() => { const id = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(id); }, []);
  if (!matches.some(m => m.st === "live")) return null;
  const s = Math.round((Date.now() - at) / 1000);
  return <span className="upd"><i />Scores en direct · mis à jour {s < 3 ? "à l'instant" : `il y a ${s} s`}</span>;
}
