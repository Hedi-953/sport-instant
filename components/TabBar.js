"use client";
import Link from "next/link";

// Barre d'onglets en bas de l'écran, sur téléphone uniquement
export default function TabBar() {
  const search = e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); window.dispatchEvent(new Event("si-search")); };
  return (
    <nav id="tabbar" aria-label="Navigation mobile">
      <Link href="/#matchs"><span aria-hidden="true">⚽</span>Matchs</Link>
      <Link href="/#favoris"><span aria-hidden="true">★</span>Favoris</Link>
      <a href="#q" onClick={search}><span aria-hidden="true">🔍</span>Recherche</a>
      <Link href="/pronos"><span aria-hidden="true">🏆</span>Pronos</Link>
    </nav>
  );
}
