"use client";
import Link from "next/link";
import { PAYS } from "@/lib/config";
import { useApp } from "./Providers";

export default function Board({ m }) {
  const { pays } = useApp();
  if (!m) return null;
  return (
    <Link className="board" href={`/match/${m.id}`}>
      <div className="st">{m.st === "live" && <i />}{m.st === "live" ? "En direct" : ""} {m.t} · {m.c}</div>
      <div className="score"><span className="t">{m.h}</span><span className="n">{m.sh ?? "-"} – {m.sa ?? "-"}</span><span className="t">{m.a}</span></div>
      <div className="tv">À voir en {PAYS[pays]} sur {(m.tv[pays] || ["—"]).map(c => <b key={c}>{c.replace("*", "")}</b>)}</div>
    </Link>
  );
}
