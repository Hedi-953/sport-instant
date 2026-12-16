"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { PSEUDO_RE, PSEUDO_HELP } from "@/lib/age";

const clean = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]/g, "");
const cap = s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
const r = n => Math.floor(Math.random() * n);

// Propositions à partir du prénom : Hedi27, Hedi_93, Hedi#412, Hedi-Foot…
function candidates(first, birth) {
  let base = cap(clean(first)).slice(0, 12) || "Fan";
  if (base.length < 3) base = base + "Fan";
  const yy = birth ? String(birth).slice(2, 4) : String(10 + r(89));
  const words = ["Foot", "Sport", "Live", "Prono", "Goal", "Fan"];
  const list = [`${base}${yy}`, `${base}_${yy}`, `${base}#${100 + r(900)}`, `${base}-${words[r(words.length)]}`, `${base}${10 + r(90)}`,
    `${base}_${words[r(words.length)]}${r(10)}`, `${base}#${r(10)}${String.fromCharCode(65 + r(26))}`, `${base}-${1000 + r(9000)}`, `${base}${String.fromCharCode(65 + r(26))}${r(100)}`, `${base}_${yy}${r(10)}`];
  return [...new Set(list)].filter(p => PSEUDO_RE.test(p));
}

async function taken(list) {
  if (!supabase || !list.length) return [];
  const { data } = await supabase.rpc("pseudos_taken", { p_list: list });
  return (data || []).map(x => (typeof x === "string" ? x : x.pseudos_taken)).map(x => String(x).toLowerCase());
}

// Champ pseudo : vérifie en direct qu'il est libre et propose des pseudos disponibles
export default function PseudoField({ value, onChange, first, birth, id = "pseudo", current }) {
  const [state, setState] = useState("");
  const [sugg, setSugg] = useState([]);
  const refresh = async () => { const c = candidates(first, birth); const t = await taken(c); setSugg(c.filter(p => !t.includes(p.toLowerCase())).slice(0, 4)); };
  useEffect(() => { refresh(); }, [first, birth]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!value) return setState("");
    if (!PSEUDO_RE.test(value)) return setState("bad");
    if (current && value.toLowerCase() === current.toLowerCase()) return setState("ok");
    setState("…");
    const t = setTimeout(async () => setState((await taken([value])).length ? "taken" : "ok"), 350);
    return () => clearTimeout(t);
  }, [value, current]);
  return (
    <div className="pseudo">
      <label htmlFor={id} className="note lab">Pseudo (visible par tes amis)</label>
      <input id={id} required minLength={3} maxLength={20} pattern="[A-Za-z0-9#_\-]{3,20}" title={PSEUDO_HELP} autoComplete="nickname"
        value={value} onChange={e => onChange(e.target.value.replace(/\s/g, ""))} aria-describedby={`${id}-st`} />
      <p id={`${id}-st`} className={`note pst ${state}`}>
        {state === "ok" ? "✓ Disponible" : state === "taken" ? "✗ Déjà pris, choisis-en un autre" : state === "bad" ? `✗ ${PSEUDO_HELP}` : state === "…" ? "Vérification…" : PSEUDO_HELP}
      </p>
      {sugg.length > 0 && <div className="sugg"><span className="note">Idées :</span>{sugg.map(p => <button key={p} type="button" onClick={() => onChange(p)}>{p}</button>)}<button type="button" className="linkb" onClick={refresh}>Autres idées</button></div>}
    </div>
  );
}
export const pseudoTaken = async p => (await taken([p])).length > 0;
