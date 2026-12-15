import Link from "next/link";
import { notFound } from "next/navigation";
import { getLegal, getLegalPages } from "@/lib/legal";

export function generateStaticParams() { return getLegalPages().map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }) {
  const p = getLegal((await params).slug);
  return p ? { title: p.title } : {};
}

export default async function LegalPage({ params }) {
  const { slug } = await params;
  const p = getLegal(slug);
  if (!p) notFound();
  return (
    <main className="band">
      <div className="wrap">
        <nav className="legalnav scroll" aria-label="Pages légales">
          {getLegalPages().map(x => <Link key={x.slug} href={`/legal/${x.slug}`} aria-current={x.slug === slug ? "page" : undefined}>{x.title}</Link>)}
        </nav>
        <article className="page" style={{ margin: 0 }}>
          <h1>{p.title}</h1>
          <div className="article legal" dangerouslySetInnerHTML={{ __html: p.html }} />
        </article>
      </div>
    </main>
  );
}
