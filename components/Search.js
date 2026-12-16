"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function Search() {
  const [q, setQ] = useState("");
  const [res, setRes] = useState(null);
  const [sel, setSel] = useState(0);
  const router = useRouter();
  const box = useRef(null);

  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return; }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try { const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctl.signal }); setRes((await r.json()).results); setSel(0); } catch {}
    }, 200);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q]);
  useEffect(() => {
    const out = e => { if (!box.current?.contains(e.target)) setRes(null); };
    const focus = () => box.current?.querySelector("input")?.focus();
    document.addEventListener("click", out); window.addEventListener("si-search", focus);
    return () => { document.removeEventListener("click", out); window.removeEventListener("si-search", focus); };
  }, []);

  const go = r => { setQ(""); setRes(null); router.push(r.href); };
  function key(e) {
    if (!res?.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setSel(s => Math.min(s + 1, res.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel(s => Math.max(s - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); go(res[sel]); }
    if (e.key === "Escape") setRes(null);
  }
  return (
    <div className="search" role="search" ref={box}>
      <label htmlFor="q" className="sr">Rechercher une équipe, un joueur ou une compétition</label>
      <input id="q" type="search" autoComplete="off" placeholder="Équipe, joueur, compétition…" value={q} onChange={e => setQ(e.target.value)} onKeyDown={key}
        role="combobox" aria-expanded={!!res} aria-controls="qres" aria-autocomplete="list" />
      {res && (
        <div id="qres" role="listbox">
          {res.length ? res.map((r, i) => (
            <button key={r.k + r.n} type="button" role="option" aria-selected={i === sel} onClick={() => go(r)}>
              <span><b>{r.n}</b><br /><small>{r.sub}</small></span><small>{r.k}</small>
            </button>
          )) : <p className="note">Aucun résultat pour « {q} ». Essaie le nom d'une équipe, d'un joueur ou d'une compétition suivie. <a href="/competitions" onClick={() => setRes(null)}>Voir toutes les compétitions →</a></p>}
        </div>
      )}
    </div>
  );
}
