"use client";
import { PAYS } from "@/lib/config";
import { useApp } from "./Providers";

export function Tag({ ch }) {
  if (ch === "—") return <span className="note">Pas de diffusion connue</span>;
  if (ch[0] === "*") return <span className="tag free">{ch.slice(1)} · gratuit</span>;
  return <span className="tag">{ch}</span>;
}

export function TvLine({ m }) {
  const { pays } = useApp();
  return <div className="tvs"><span className="note">TV {PAYS[pays]} :</span> {(m.tv[pays] || ["—"]).map(c => <Tag key={c} ch={c} />)}</div>;
}

export function TvAll({ m }) {
  return (
    <div className="scroll"><table><tbody>
      {Object.entries(PAYS).map(([p, n]) => <tr key={p}><td>{n}</td><td>{(m.tv[p] || ["—"]).map(c => <Tag key={c} ch={c} />)}</td></tr>)}
    </tbody></table></div>
  );
}
