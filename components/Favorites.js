"use client";
import Link from "next/link";
import { useApp } from "./Providers";
import { useLive } from "./Live";
import InstallApp from "./InstallApp";
import { AlertSettings } from "./Alerts";

export default function Favorites() {
  const { fav, toggleFav, isFav } = useApp();
  const { matches } = useLive();
  const sports = [...new Set(["Football", ...matches.map(m => m.s)])];
  const mine = matches.filter(isFav);
  return (
    <section className="band" id="favoris">
      <div className="wrap">
        <div className="head"><h2>Mes favoris</h2><span className="note">Enregistrés sur cet appareil</span></div>
        <p className="note" style={{ margin: 0 }}>Sports que je suis :</p>
        <div className="sp" role="group" aria-label="Sports suivis">
          {sports.map(s => <button key={s} type="button" aria-pressed={fav.s.includes(s)} onClick={() => toggleFav("s", s)}>{fav.s.includes(s) ? "★ " : ""}{s}</button>)}
        </div>
        {mine.length ? (
          <div className="fl">
            {mine.map(m => (
              <Link key={m.id} className="fm" href={`/match/${m.id}`}>
                <span><b className={m.st === "live" ? "live" : ""}>{m.t}</b> · {m.h}{m.race ? "" : ` – ${m.a}`} <small className="note">{m.s}</small></span>
                <span className="fs">{m.sh != null && !m.race ? `${m.sh} – ${m.sa}` : ""}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="note">{fav.t.length || fav.s.length ? "Pas de match de tes favoris aujourd'hui." : "Aucun favori pour l'instant. Touche l'étoile ☆ à côté d'une équipe, ou un sport ci-dessus : ses matchs s'afficheront ici, et en premier dans la liste."}</p>
        )}
        <AlertSettings />
        <InstallApp />
      </div>
    </section>
  );
}
