import Link from "next/link";
import Hero from "@/components/Hero";
import MatchList from "@/components/MatchList";
import LiveProvider, { Updated } from "@/components/Live";
import Favorites from "@/components/Favorites";
import Newsletter from "@/components/Newsletter";
import Ad from "@/components/Ad";
import ArtCard from "@/components/ArtCard";
import { getMatches } from "@/lib/data";
import { getArticles } from "@/lib/articles";
import { RANK } from "@/lib/sample";

export const revalidate = 60; // la page se met à jour toutes les 60 secondes

export default async function Home() {
  const { matches, sample, covered } = await getMatches();
  const arts = getArticles().slice(0, 4);
  const date = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" }).format(new Date());
  return (
    <main>
      {sample && <p className="sample">{covered.length ? `Données réelles : ${covered.join(", ")}. Les autres sports affichent encore des exemples.` : "Données d'exemple : branche une API (voir le guide) pour afficher les vrais résultats."}</p>}
      <LiveProvider initial={matches}>
      <Hero />
      <Favorites />
      <section className="band" id="matchs">
        <div className="wrap grid">
          <div>
            <div className="head"><h2>Matchs, combats et courses du {date}</h2><Updated /></div>
            <MatchList />
          </div>
          <aside>
            <Ad place="side" className="rect sticker" title="Votre pub ici" text="Encart 300 × 250" />
            <div className="tbl">
              <h3>Ligue 1, top 5</h3>
              <table><tbody>{RANK.map((r, i) => <tr key={r[0]}><td>{i + 1}. {r[0]}</td><td>{r[1]} pts</td></tr>)}</tbody></table>
              <p className="note">Classement d'exemple</p>
            </div>
            <Ad place="side2" className="rect" title="Publicité 300 × 600" text="Demi-page" />
          </aside>
        </div>
      </section>
      </LiveProvider>
      <section className="band arts">
        <div className="wrap">
          <h2>À la une</h2>
          <div className="cards">
            {arts.slice(0, 2).map(a => <ArtCard key={a.slug} a={a} />)}
            <div className="card adcard"><Ad place="feed" title="Article sponsorisé" text="Emplacement au milieu des articles" /></div>
            {arts.slice(2).map(a => <ArtCard key={a.slug} a={a} />)}
          </div>
          <p><Link className="back" href="/articles">Tous les articles →</Link></p>
          <Newsletter />
        </div>
      </section>
    </main>
  );
}

