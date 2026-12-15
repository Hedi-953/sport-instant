// Connecteur Sportmonks (API football v3). Documentation : https://docs.sportmonks.com/football
// À vérifier avec ta clé : les noms exacts des champs dépendent de ton abonnement.
import { PAYS } from "./config";

const BASE = "https://api.sportmonks.com/v3/football";
const INCLUDE = "participants;scores;state;league;events.type;lineups;tvStations.tvStation;tvStations.country";

function today() {
  // Date du jour à Paris, au format AAAA-MM-JJ
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
}

function hour(utc) {
  const d = new Date(utc.replace(" ", "T") + "Z");
  return new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }).format(d);
}

async function get(path, revalidate) {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${BASE}/${path}${sep}include=${INCLUDE}&per_page=50&api_token=${process.env.SPORTMONKS_TOKEN}`, { next: { revalidate } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { data = [] } = await res.json();
  return data;
}

function addDays(d, n) {
  const x = new Date(d + "T12:00:00Z");
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
}

// Matchs du jour. S'il n'y en a aucun dans les ligues de l'abonnement,
// on affiche les prochains matchs des 7 jours suivants, avec leur date.
export async function sportmonksMatches(date = today()) {
  const data = await get(`fixtures/date/${date}`, 60);
  if (data.length) return data.map(f => mapFixture(f));
  const next = await get(`fixtures/between/${addDays(date, 1)}/${addDays(date, 7)}`, 900);
  return next
    .sort((a, b) => String(a.starting_at).localeCompare(String(b.starting_at)))
    .slice(0, 12)
    .map(f => mapFixture(f, true));
}

function day(utc) {
  const d = new Date(utc.replace(" ", "T") + "Z");
  return new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "short", day: "numeric", month: "numeric" }).format(d);
}

function mapFixture(f, later = false) {
  const home = f.participants?.find(p => p.meta?.location === "home") || {};
  const away = f.participants?.find(p => p.meta?.location === "away") || {};
  const cur = (f.scores || []).filter(s => s.description === "CURRENT");
  const goals = side => cur.find(s => s.score?.participant === side)?.score?.goals;
  const code = f.state?.developer_name || "NS";
  const st = code === "NS" ? "next" : ["FT", "AET", "FT_PEN"].includes(code) ? "done" : "live";

  const tv = Object.fromEntries(Object.keys(PAYS).map(p => [p, []]));
  for (const t of f.tvStations || []) {
    const iso = t.country?.iso2;
    if (tv[iso] && t.tvStation?.name) tv[iso].push(t.tvStation.name);
  }
  for (const p in tv) if (!tv[p].length) tv[p] = ["—"];

  const starters = id => (f.lineups || []).filter(l => l.team_id === id && l.type_id === 11).map(l => l.player_name);
  const hl = starters(home.id), al = starters(away.id);

  return {
    id: `sm-${f.id}`,
    s: "Football",
    c: f.league?.name || "Football",
    h: home.name || "Domicile",
    a: away.name || "Extérieur",
    sh: st === "next" ? undefined : goals("home") ?? 0,
    sa: st === "next" ? undefined : goals("away") ?? 0,
    st,
    t: st === "next" ? (later ? `${day(f.starting_at)} ${hour(f.starting_at)}` : hour(f.starting_at)) : st === "done" ? "Terminé" : "En cours",
    ev: (f.events || []).map(e => [`${e.minute ?? ""}'`, e.type?.name || "", e.player_name || ""]),
    lu: hl.length ? { off: 1, h: hl, a: al } : undefined,
    tv,
    // Cotes : endpoint séparé (/v3/odds/pre-match/fixtures/{id}), à brancher selon l'abonnement.
  };
}
