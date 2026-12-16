"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export default function Providers({ children }) {
  const [pays, setPaysState] = useState("FR");
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  // Favoris (équipes et sports), gardés sur l'appareil
  const [fav, setFav] = useState({ t: [], s: [] });
  useEffect(() => { try { const f = JSON.parse(localStorage.getItem("si-fav")); if (f?.t && f?.s) setFav(f); } catch {} }, []);
  const toggleFav = (kind, v) => setFav(old => {
    const list = old[kind].includes(v) ? old[kind].filter(x => x !== v) : [...old[kind], v];
    const next = { ...old, [kind]: list };
    try { localStorage.setItem("si-fav", JSON.stringify(next)); } catch {}
    return next;
  });
  const isFav = m => fav.s.includes(m.s) || (!m.race && (fav.t.includes(m.h) || fav.t.includes(m.a)));

  useEffect(() => {
    try { const p = localStorage.getItem("si-pays"); if (p) setPaysState(p); } catch {}
  }, []);
  const setPays = p => { setPaysState(p); try { localStorage.setItem("si-pays", p); } catch {} };

  const loadProfile = useCallback(async s => {
    if (!supabase || !s) return setProfile(null);
    const { data } = await supabase.from("profiles").select("*").eq("id", s.user.id).maybeSingle();
    setProfile(data);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); loadProfile(data.session); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); loadProfile(s); });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const refresh = () => loadProfile(session);

  return <Ctx.Provider value={{ pays, setPays, session, profile, refresh, enabled: !!supabase, fav, toggleFav, isFav }}>{children}</Ctx.Provider>;
}
