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

async function get(path, revalidate, include = INCLUDE) {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${BASE}/${path}${sep}include=${include}&per_page=50&api_token=${process.env.SPORTMONKS_TOKEN}`, { next: { revalidate } });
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
    hid: home.id, aid: away.id, lid: f.league_id, sid: f.season_id,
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

// ---------- Fiche de match, pages équipe et compétition ----------
const smId = id => String(id).replace(/^sm-/, "");
const side = (f, loc) => f.participants?.find(p => p.meta?.location === loc) || {};
function brief(f) {
  const h = side(f, "home"), a = side(f, "away");
  const ft = (f.scores || []).filter(s => s.description === "CURRENT");
  const g = l => ft.find(s => s.score?.participant === l)?.score?.goals;
  const code = f.state?.developer_name || "NS";
  const st = code === "NS" ? "next" : ["FT", "AET", "FT_PEN"].includes(code) ? "done" : "live";
  return { id: `sm-${f.id}`, sid: f.season_id, lid: f.league_id, at: f.starting_at, date: day(f.starting_at), hour: hour(f.starting_at), h: h.name, a: a.name, hid: h.id, aid: a.id, sh: g("home"), sa: g("away"), st, c: f.league?.name };
}

// Statistiques d'un match (possession, tirs, tirs cadrés, corners)
const STAT_TYPES = [[45, "Possession", "%"], [42, "Tirs"], [86, "Tirs cadrés"], [34, "Corners"], [56, "Fautes"]];
export async function smStats(id) {
  const f = await get(`fixtures/${smId(id)}`, 60, "participants;statistics");
  const h = side(f, "home"), a = side(f, "away"), st = f.statistics || [];
  const val = (type, team) => st.find(x => x.type_id === type && x.participant_id === team)?.data?.value;
  return STAT_TYPES.map(([t, l, u]) => [l, val(t, h.id), val(t, a.id), u || ""]).filter(r => r[1] != null && r[2] != null);
}

// Les 5 derniers face-à-face
export async function smH2H(hid, aid) {
  const d = await get(`fixtures/head-to-head/${hid}/${aid}`, 86400, "participants;scores;state");
  return d.map(brief).filter(x => x.st === "done").sort((x, y) => String(y.at).localeCompare(String(x.at))).slice(0, 5);
}

// Matchs d'une équipe : 60 jours avant, 30 jours après (l'API limite à 100 jours)
export async function smTeamFixtures(teamId) {
  const t = today();
  const d = await get(`fixtures/between/${addDays(t, -60)}/${addDays(t, 30)}/${teamId}`, 900, "participants;scores;state;league");
  return d.map(brief).sort((x, y) => String(x.at).localeCompare(String(y.at)));
}

// Classement d'une saison
export async function smStandings(seasonId) {
  const d = await get(`standings/seasons/${seasonId}`, 1800, "participant");
  return d.sort((x, y) => x.position - y.position).map(r => ({ name: r.participant?.name || "?", id: r.participant_id, pts: r.points }));
}

// ---------- Recherche (équipes, joueurs, compétitions) ----------
// Les résultats dépendent de l'abonnement : l'offre gratuite ne couvre que quelques championnats.
export async function smSearch(q) {
  if (!process.env.SPORTMONKS_TOKEN) return [];
  const term = encodeURIComponent(q.trim());
  const [t, p, l] = await Promise.allSettled([
    get(`teams/search/${term}`, 86400, "country"),
    get(`players/search/${term}`, 86400, "teams.team"),
    get(`leagues/search/${term}`, 86400, "country"),
  ]);
  const out = [];
  if (t.status === "fulfilled") for (const x of t.value.slice(0, 6)) out.push({ k: "Équipe", n: x.name, sub: x.country?.name || "Football", smTeam: x.id });
  if (p.status === "fulfilled") for (const x of p.value.slice(0, 6)) {
    const team = (x.teams || []).map(r => r.team).filter(Boolean).pop();
    out.push({ k: "Joueur", n: x.display_name || x.common_name || x.name, sub: team?.name || "Football", smTeam: team?.id, teamName: team?.name });
  }
  if (l.status === "fulfilled") for (const x of l.value.slice(0, 4)) out.push({ k: "Compétition", n: x.name, sub: x.country?.name || "Football", smLeague: x.id });
  return out;
}

// Fiche d'une équipe à partir de son numéro Sportmonks
export async function smTeam(id) {
  const t = await get(`teams/${id}`, 86400, "country");
  return t?.id ? { id: t.id, name: t.name, country: t.country?.name } : null;
}
