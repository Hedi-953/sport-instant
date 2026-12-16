import Link from "next/link";

export default function ArtCard({ a }) {
  const c = a.colors || ["#0d1b3d", "#00d6b9"];
  return (
    <article className="card">
      <Link href={`/articles/${a.slug}`}>
        {a.auto ? <img src={`/api/og/article/${a.slug}`} alt="" loading="lazy" width="1200" height="630" /> : <svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill={c[0]} /><circle cx="220" cy="64" r="70" fill={c[1]} opacity=".85" /><circle cx="70" cy="130" r="40" fill="#fff" opacity=".12" /><path d="M0 120 Q150 90 300 120 V150 H0Z" fill="#000" opacity=".25" /></svg>}
        <div><span className="kick">{a.sport}</span><h3>{a.title}</h3><p>{a.excerpt}</p></div>
      </Link>
    </article>
  );
}
