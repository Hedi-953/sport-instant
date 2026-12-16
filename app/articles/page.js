import { getArticles } from "@/lib/articles";
import ArtCard from "@/components/ArtCard";
export const metadata = { title: "Articles" };
export default function Articles() {
  return (
    <main className="band arts">
      <div className="wrap"><h2>Articles</h2>
        <div className="cards">{getArticles().slice(0, 60).map(a => <ArtCard key={a.slug} a={a} />)}</div>
      </div>
    </main>
  );
}
