import { ImageResponse } from "next/og";
import { getArticle } from "@/lib/articles";

// Image de une d'un article (1200 × 630), générée par le site aux couleurs Lagon :
// aucune photo extérieure, donc aucun problème de droits.
// Articles automatiques : compétition, équipes et score. Autres articles : titre.
export async function GET(req, { params }) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return new Response("Article introuvable", { status: 404 });
  const [c1, c2] = a.colors || ["#0d1b3d", "#00d6b9"];
  const teams = Array.isArray(a.equipes) && a.equipes.length === 2 && a.sport !== "Sport auto" ? a.equipes : null;
  const [sh, sa] = String(a.score || "").split("-");
  const label = a.etat === "done" ? "RÉSULTAT" : a.etat === "live" ? "● EN DIRECT" : a.etat === "off" ? "REPORTÉ" : a.etat ? "AVANT-MATCH" : String(a.sport || "").toUpperCase();
  const fit = s => (s.length > 18 ? 44 : s.length > 12 ? 52 : 60);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: `linear-gradient(135deg, ${c1}, #16306b)`, color: "#fff", padding: 60, fontFamily: "sans-serif", position: "relative" }}>
        <div style={{ position: "absolute", right: -120, top: -80, width: 520, height: 520, borderRadius: 260, background: c2, opacity: 0.18, display: "flex" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 800 }}>
          <span style={{ display: "flex" }}>SPORT<span style={{ color: "#ff6b5b" }}>INSTANT</span></span>
          <span style={{ fontSize: 28, color: a.etat === "live" ? "#ff6b5b" : "#9fb3dd" }}>{label}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
          <span style={{ fontSize: 32, color: c2, fontWeight: 700 }}>{[a.sport, a.competition].filter(Boolean).join(" · ")}</span>
          {teams ? (
            <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
              <span style={{ fontSize: fit(teams[0]), fontWeight: 800, width: 400, display: "flex", justifyContent: "flex-end", textAlign: "right" }}>{teams[0]}</span>
              <span style={{ fontSize: 96, fontWeight: 900, color: "#00d6b9", display: "flex" }}>{a.score ? `${sh} – ${sa}` : "VS"}</span>
              <span style={{ fontSize: fit(teams[1]), fontWeight: 800, width: 400, display: "flex" }}>{teams[1]}</span>
            </div>
          ) : (
            <span style={{ fontSize: 58, fontWeight: 800, textAlign: "center", maxWidth: 1000, display: "flex", justifyContent: "center" }}>{a.title}</span>
          )}
          {a.vainqueur && <span style={{ fontSize: 36, color: "#00d6b9", display: "flex" }}>Vainqueur : {a.vainqueur}</span>}
        </div>
        <div style={{ display: "flex", justifyContent: "center", fontSize: 28, color: "#9fb3dd" }}>{teams ? a.title.split(" : ").slice(1).join(" : ") || "" : "Résultats, chaînes TV et analyses"}</div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } }
  );
}
