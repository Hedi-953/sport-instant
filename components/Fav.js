"use client";
import { useApp } from "./Providers";

// Étoile pour suivre une équipe
export default function Fav({ name, big }) {
  const { fav, toggleFav } = useApp();
  const on = fav.t.includes(name);
  if (big) return <button type="button" className="btn" onClick={() => toggleFav("t", name)} aria-pressed={on}>{on ? "★ Suivie" : "☆ Suivre cette équipe"}</button>;
  return <button type="button" className="fav" aria-pressed={on} aria-label={`${on ? "Ne plus suivre" : "Suivre"} ${name}`} onClick={() => toggleFav("t", name)}>{on ? "★" : "☆"}</button>;
}
