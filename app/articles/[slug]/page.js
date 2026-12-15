import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getArticles } from "@/lib/articles";
import Ad from "@/components/Ad";

export function generateStaticParams() { return getArticles().map(a => ({ slug: a.slug })); }
export async function generateMetadata({ params }) {
  const a = getArticle((await params).slug);
  return a ? { title: a.title, description: a.excerpt } : {};
}

export default async function ArticlePage({ params }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  return (
    <main className="band">
      <div className="wrap grid">
        <article className="page" style={{ margin: 0 }}>
          <Link className="back" href="/articles">← Articles</Link>
          <p className="kick">{a.sport} · {a.date}</p>
          <h1>{a.title}</h1>
          <div className="article" dangerouslySetInnerHTML={{ __html: a.html }} />
        </article>
        <aside><Ad place="side" className="rect sticker" title="Votre pub ici" text="Encart 300 × 250" /></aside>
      </div>
    </main>
  );
}
