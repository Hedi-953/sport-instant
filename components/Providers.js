"use client";
import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { ageOf, MIN_PRONOS, MIN_ODDS } from "@/lib/age";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const read = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const union = (a = [], b = []) => [...new Set([...a, ...b])];

export default function Providers({ children }) {
  const [pays, setPaysState] = useState("FR");
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [fav, setFav] = useState({ t: [], s: [] });   // équipes et sports suivis
  const [adult18, setAdult18] = useState(false);
  const [recovery, setRecovery] = useState(false);  // arrivé par le lien « mot de passe oublié »       // 18+ confirmé sur cet appareil (visiteur sans compte)
  const prof = useRef(null);
  prof.current = profile;

  // Réglages gardés sur l'appareil (visiteur sans compte)
  useEffect(() => {
    const f = read("si-fav", null); if (f?.t && f?.s) setFav(f);
    const p = localStorage.getItem("si-pays"); if (p && !p.startsWith('"')) setPaysState(p);
    setAdult18(read("si-18", false) === true);
  }, []);

  // Avec un compte : les réglages sont enregistrés dans le profil, donc identiques sur téléphone et ordinateur
  const saveProfile = useCallback(async patch => {
    const p = prof.current;
    if (!supabase || !p) return;
    await supabase.from("profiles").update(patch).eq("id", p.id);
    setProfile(x => (x ? { ...x, ...patch } : x));
  }, []);

  const setPays = p => { setPaysState(p); try { localStorage.setItem("si-pays", p); } catch {} saveProfile({ country: p }); };

  const toggleFav = (kind, v) => setFav(old => {
    const list = old[kind].includes(v) ? old[kind].filter(x => x !== v) : [...old[kind], v];
    const next = { ...old, [kind]: list };
    write("si-fav", next);
    saveProfile({ favs: next });
    return next;
  });
  const isFav = m => fav.s.includes(m.s) || (!m.race && (fav.t.includes(m.h) || fav.t.includes(m.a)));

  // Âge : un compte majeur, ou une confirmation sur l'appareil
  // Avec une date de naissance, c'est elle qui décide ; sinon, confirmation sur l'appareil
  const age = ageOf(profile?.birthdate);
  const isAdult = age != null ? age >= MIN_ODDS : !!profile?.adult || adult18;
  const canPronos = age == null || age >= MIN_PRONOS;
  const isPremium = !!profile?.premium_until && new Date(profile.premium_until) > new Date();
  const confirmAdult = () => { if (prof.current?.birthdate) return; setAdult18(true); write("si-18", true); };

  // Chargement du profil. Plusieurs appels peuvent arriver en même temps (session + événement de connexion) :
  // on n'en fait qu'un à la fois, pour ne pas essayer de créer deux fois le même profil.
  const loading = useRef(null);
  const loadProfile = useCallback(async s => {
    if (!supabase || !s) return setProfile(null);
    if (loading.current?.id === s.user.id) return loading.current.p;
    const p = (async () => {
      const get = async () => (await supabase.from("profiles").select("*").eq("id", s.user.id).maybeSingle()).data;
      let data = await get();
      // Première connexion après l'inscription : on crée le profil avec le pseudo et la date de naissance donnés
      const meta = s.user.user_metadata || {};
      if (!data && meta.pseudo && meta.birthdate) {
        const country = (() => { try { return localStorage.getItem("si-pays") || "FR"; } catch { return "FR"; } })();
        await supabase.from("profiles").insert({ id: s.user.id, pseudo: meta.pseudo, birthdate: meta.birthdate, country, favs: read("si-fav", { t: [], s: [] }) });
        data = await get(); // créé (ou déjà créé par un autre onglet) ; sinon pseudo pris : l'écran « Dernière étape » le fera changer
      }
      setProfile(data);
      if (!data) return;
      if (data.country) { setPaysState(data.country); try { localStorage.setItem("si-pays", data.country); } catch {} }
      // Favoris : on réunit ceux de l'appareil et ceux du compte
      const local = read("si-fav", { t: [], s: [] });
      const merged = { t: union(data.favs?.t, local.t), s: union(data.favs?.s, local.s) };
      setFav(merged); write("si-fav", merged);
      if (merged.t.length !== (data.favs?.t || []).length || merged.s.length !== (data.favs?.s || []).length)
        await supabase.from("profiles").update({ favs: merged }).eq("id", data.id);
    })();
    loading.current = { id: s.user.id, p };
    try { await p; } finally { if (loading.current?.p === p) loading.current = null; }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); loadProfile(data.session); });
    const { data: sub } = supabase.auth.onAuthStateChange((e, s) => { if (e === "PASSWORD_RECOVERY") setRecovery(true); setSession(s); loadProfile(s); });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const refresh = () => loadProfile(session);

  return (
    <Ctx.Provider value={{ pays, setPays, session, profile, refresh, saveProfile, enabled: !!supabase, fav, toggleFav, isFav, isAdult, canPronos, age, confirmAdult, isPremium, recovery, setRecovery }}>
      {children}
    </Ctx.Provider>
  );
}
