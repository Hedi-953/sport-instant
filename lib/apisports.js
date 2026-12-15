// Connecteur API-Sports (https://api-sports.io) pour les sports autres que le football.
// Une seule clé (APISPORTS_KEY) donne accès à tous les sports de ton abonnement.
// Plan gratuit : environ 100 requêtes par jour et par sport, d'où un rafraîchissement toutes les 15 min par défaut.
import { PAYS } from "./config";

const REFRESH = Number(process.env.APISPORTS_REFRESH || 900);

const SPORTS = [
  { s: "Basket", host: "v1.basketball.api-sports.io", path: "games" },
  { s: "Rugby", host: "v1.rugby.api-sports.io", path: "games" },
  { s: "Handball", host: "v1.handball.api-sports.io", path: "games" },
  { s: "Volley", host: "v1.volleyball.api-sports.io", path: "games" },
  { s: "MMA", host: "v1.mma.api-sports.io", path: "fights" },
  { s: "Sport auto", host: "v1.formula-1.api-sports.io", path: "races" },
];
export const APISPORTS_SPORTS = SPORTS.map(x => x.s);

const DONE = ["FT", "AOT", "AP", "AET", "PEN", "Finished", "Completed"];
const NOT_STARTED = ["NS", "TBD", "Scheduled"];
const OFF = ["POST", "CANC", "PST", "ABD", "AWD", "WO", "Cancelled", "Postponed"];
const NO_TV = Object.fromEntries(Object.keys(PAYS).map(p => [p, ["—"]]));

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
const hour = iso => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const num = v => (v && typeof v === "object" ? v.total ?? null : v ?? null);

function status(short) {
  if (OFF.includes(short)) return { st: "done", t: "Reporté / annulé" };
  if (NOT_STARTED.includes(short)) return { st: "next" };
  if (DONE.includes(short)) return { st: "done", t: "Terminé" };
  return { st: "live", t: "En cours" };
}

async function call(host, path, date) {
  const res = await fetch(`https://${host}/${path}?date=${date}&timezone=Europe/Paris`, {
    headers: { "x-apisports-key": process.env.APISPORTS_KEY },
    next: { revalidate: REFRESH },
  });
  if (!res.ok) throw new Error(`${host} HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors && Object.keys(json.errors).length) throw new Error(`${host} ${JSON.stringify(json.errors)}`);
  return json.response || [];
}

function mapGame(s, g) {
  const { st, t } = status(g.status?.short || g.status);
  const started = st !== "next";
  return {
    id: `as-${s}-${g.id}`.toLowerCase().replace(/\s+/g, "-"),
    s, c: g.league?.name || s,
    h: g.teams?.home?.name || "Domicile", a: g.teams?.away?.name || "Extérieur",
    sh: started ? num(g.scores?.home) ?? undefined : undefined,
    sa: started ? num(g.scores?.away) ?? undefined : undefined,
    st, t: t || hour(g.date), tv: NO_TV,
  };
}

function mapFight(f) {
  const { st, t } = status(f.status?.short);
  const w = f.fighters?.first?.winner ? f.fighters.first.name : f.fighters?.second?.winner ? f.fighters.second.name : null;
  return {
    id: `as-mma-${f.id}`, s: "MMA", c: [f.slug, f.category].filter(Boolean).join(" · ") || "MMA",
    h: f.fighters?.first?.name || "Combattant 1", a: f.fighters?.second?.name || "Combattant 2",
    st, t: t || hour(f.date), tv: NO_TV,
    ev: w ? [["Résultat", "Victoire", w]] : undefined,
  };
}

function mapRace(r) {
  const { st, t } = status(r.status);
  return {
    id: `as-f1-${r.id}`, s: "Sport auto", race: 1,
    c: `${r.competition?.name || "Formule 1"} · ${r.type || "Course"}`,
    h: r.competition?.name || "Grand Prix", a: r.circuit?.name || "",
    st, t: t || hour(r.date), tv: NO_TV,
  };
}

// Récupère tous les sports en parallèle. Un sport en erreur est ignoré sans bloquer les autres.
export async function apisportsMatches(date = today()) {
  const results = await Promise.allSettled(SPORTS.map(async ({ s, host, path }) => {
    const list = await call(host, path, date);
    if (s === "MMA") return list.map(mapFight);
    if (s === "Sport auto") return list.map(mapRace);
    return list.map(g => mapGame(s, g));
  }));
  const ok = new Set();
  const matches = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled") { ok.add(SPORTS[i].s); matches.push(...r.value); }
    else console.error("API-Sports :", r.reason?.message);
  });
  return { matches, sports: ok };
}
