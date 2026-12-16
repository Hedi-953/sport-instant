import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getArticles, frDate } from "@/lib/articles";
import Ad from "@/components/Ad";

export function generateStaticParams() { return getArticles().map(a => ({ slug: a.slug })); }
export async function generateMetadata({ params }) {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return { title: a.title, description: a.excerpt, openGraph: { type: "article", title: a.title, description: a.excerpt, publishedTime: a.date, modifiedTime: a.updated || a.date } };
}

export default async function ArticlePage({ params }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  return (
    <main className="band">
      <div className="wrap grid">
        <article className="page" style={{ margin: 0 }}>
          <Link className="back" href="/articles">← Articles</Link>
          <p className="kick">{a.sport} · Publié le {frDate(a.date)}{a.updated ? ` · Mis à jour le ${frDate(a.updated)}` : ""}</p>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title, description: a.excerpt, datePublished: a.date, dateModified: a.updated || a.date, articleSection: a.sport }).replace(/</g, "\\u003c") }} />
          <h1>{a.title}</h1>
          <div className="article" dangerouslySetInnerHTML={{ __html: a.html }} />
        </article>
        <aside><Ad place="side" className="rect sticker" title="Votre pub ici" text="Encart 300 × 250" /></aside>
      </div>
    </main>
  );
}
