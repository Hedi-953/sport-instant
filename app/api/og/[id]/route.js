import { ImageResponse } from "next/og";
import { getMatch } from "@/lib/data";

// Image de partage (1200 × 630) : score ou heure du match, aux couleurs du site.
// ?prono=... ajoute « Mon prono : ... » en bas de l'image.
export async function GET(req, { params }) {
  const { id } = await params;
  const { match: m } = await getMatch(id);
  if (!m) return new Response("Match introuvable", { status: 404 });
  const prono = new URL(req.url).searchParams.get("prono");
  const score = m.race ? m.a : m.sh != null ? `${m.sh} – ${m.sa}` : m.t;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "linear-gradient(135deg,#0d1b3d,#16306b)", color: "#fff", padding: 60, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 800 }}>
          <span style={{ display: "flex" }}>SPORT<span style={{ color: "#ff6b5b" }}>INSTANT</span></span>
          <span style={{ fontSize: 28, color: m.st === "live" ? "#ff6b5b" : "#9fb3dd" }}>{m.st === "live" ? "● EN DIRECT" : m.st === "done" ? "TERMINÉ" : "À VENIR"}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <span style={{ fontSize: 30, color: "#9fb3dd" }}>{m.c}</span>
          {m.race ? <span style={{ fontSize: 64, fontWeight: 800 }}>{m.h}</span> : (
            <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
              <span style={{ fontSize: 56, fontWeight: 800, width: 380, textAlign: "right", justifyContent: "flex-end", display: "flex" }}>{m.h}</span>
              <span style={{ fontSize: 96, fontWeight: 900, color: "#00d6b9" }}>{score}</span>
              <span style={{ fontSize: 56, fontWeight: 800, width: 380 }}>{m.a}</span>
            </div>
          )}
          {m.race && <span style={{ fontSize: 40, color: "#00d6b9" }}>{score}</span>}
        </div>
        <div style={{ display: "flex", justifyContent: "center", fontSize: 34 }}>
          {prono ? <span style={{ background: "#ff6b5b", color: "#0d1b3d", borderRadius: 16, padding: "10px 28px", fontWeight: 800 }}>Mon prono : {prono}</span> : <span style={{ color: "#9fb3dd" }}>Résultats, chaînes TV et pronos entre amis</span>}
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
