"use client";
import Link from "next/link";
import { PAYS } from "@/lib/config";
import { useApp } from "./Providers";
import { useLive } from "./Live";

export default function Board() {
  const { pays } = useApp();
  const { matches, changed } = useLive();
  const m = matches.find(x => x.st === "live" && !x.race) || matches[0];
  if (!m) return null;
  return (
    <Link className={`board ${changed[m.id] ? "flash" : ""}`} key={`${m.id}-${changed[m.id] || 0}`} href={`/match/${m.id}`}>
      <div className="st">{m.st === "live" && <i />}{m.st === "live" ? "En direct" : ""} {m.t} · {m.c}</div>
      <div className="score"><span className="t">{m.h}</span><span className="n">{m.sh ?? "-"} – {m.sa ?? "-"}</span><span className="t">{m.a}</span></div>
      <div className="tv">À voir en {PAYS[pays]} sur {(m.tv[pays] || ["—"]).map(c => <b key={c}>{c.replace("*", "")}</b>)}</div>
    </Link>
  );
}
