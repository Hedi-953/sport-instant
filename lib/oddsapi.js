// Connecteur The Odds API (https://the-odds-api.com) : vraies cotes des bookmakers, avant et pendant les matchs.
// Clé : ODDS_API_KEY. Région « fr » = opérateurs agréés en France par l'ANJ (Winamax, Betclic, Unibet, PMU, Parions Sport, NetBet…).
// Chaque appel coûte 1 crédit par compétition : le plan gratuit (500 crédits par mois) suffit pour tester,
// pas pour des cotes en direct. Règle la fréquence avec ODDS_REFRESH (secondes, 1800 par défaut).
import { norm } from "./slug";

const REFRESH = Number(process.env.ODDS_REFRESH || 1800);
const REGION = process.env.ODDS_REGION || "fr";

// Compétitions → code The Odds API (https://the-odds-api.com/sports-odds-data/sports-apis.html).
// On ne demande que les compétitions qui ont un match affiché, pour économiser les crédits.
const KEYS = [
  [/^ligue 1/i, "soccer_france_ligue_one"], [/^ligue 2/i, "soccer_france_ligue_two"],
  [/^premier league/i, "soccer_epl"], [/^(la ?liga|liga)\b/i, "soccer_spain_la_liga"], [/^serie a/i, "soccer_italy_serie_a"],
  [/^bundesliga/i, "soccer_germany_bundesliga"], [/^champions league/i, "soccer_uefa_champs_league"],
  [/^europa league/i, "soccer_uefa_europa_league"], [/^conference league/i, "soccer_uefa_europa_conference_league"],
  [/^superliga/i, "soccer_denmark_superliga"], [/^(scottish )?premiership/i, "soccer_spl"],
  [/^eredivisie/i, "soccer_netherlands_eredivisie"], [/^(liga portugal|primeira)/i, "soccer_portugal_primeira_liga"],
  [/^(pro league|jupiler)/i, "soccer_belgium_first_div"], [/^nba/i, "basketball_nba"], [/^euroleague/i, "basketball_euroleague"],
];
export function sportKeys(matches) {
  if (process.env.ODDS_SPORTS) return process.env.ODDS_SPORTS.split(",").map(s => s.trim()).filter(Boolean);
  const keys = new Set();
  for (const m of matches) if (m.st !== "done") for (const [re, k] of KEYS) if (re.test(String(m.c || "").trim())) keys.add(k);
  return [...keys];
}

export const oddsStatus = { at: null, remaining: null, used: null, sports: {} };

async function fetchSport(key) {
  const url = `https://api.the-odds-api.com/v4/sports/${key}/odds?regions=${REGION}&markets=h2h&oddsFormat=decimal&apiKey=${process.env.ODDS_API_KEY}`;
  const res = await fetch(url, { next: { revalidate: REFRESH } });
  oddsStatus.at = new Date().toISOString();
  oddsStatus.remaining = res.headers.get("x-requests-remaining") ?? oddsStatus.remaining;
  oddsStatus.used = res.headers.get("x-requests-used") ?? oddsStatus.used;
  if (!res.ok) { oddsStatus.sports[key] = `erreur ${res.status}`; throw new Error(`${key} HTTP ${res.status}`); }
  const data = await res.json();
  oddsStatus.sports[key] = `${data.length} matchs avec cotes`;
  return data;
}

// Toutes les rencontres avec cotes des compétitions demandées
export async function oddsEvents(keys) {
  const all = await Promise.allSettled(keys.map(fetchSport));
  all.forEach((r, i) => r.status === "rejected" && console.error("Cotes indisponibles :", keys[i], r.reason?.message));
  return all.flatMap(r => (r.status === "fulfilled" ? r.value : []));
}

// Deux noms désignent-ils la même équipe ? (« Paris Saint Germain » et « Paris SG », « Olympique de Marseille » et « Marseille »)
const STOP = new Set(["fc", "sc", "ac", "as", "cf", "afc", "club", "de", "du", "the", "olympique", "sporting", "real", "stade"]);
const ALIAS = { psg: "paris st germain", om: "marseille", ol: "lyon", "man utd": "manchester united", "man city": "manchester city", barca: "barcelona", "barcelone": "barcelona", "seville": "sevilla" };
// Même ville, orthographe différente selon la langue
const CITY = [[/munchen/g, "munich"], [/koln/g, "cologne"], [/sevilla|seville/g, "sevilla"], [/lisboa/g, "lisbon"], [/napoli/g, "naples"], [/roma\b/g, "rome"], [/milano/g, "milan"], [/torino/g, "turin"]];
const words = s => { let n = norm(s).replace(/saint/g, "st"); for (const [re, v] of CITY) n = n.replace(re, v); n = ALIAS[n] || n; return n.split(/[^a-z0-9]+/).filter(w => w.length > 1 && !STOP.has(w)); };
const hit = (w, B) => B.some(x => x === w || (w.length >= 3 && x.startsWith(w)) || (x.length >= 3 && w.startsWith(x)));
// Part des mots de A retrouvés dans B (« sg » couvre « st germain » par les initiales)
function cover(A, B) {
  const ok = A.map(w => hit(w, B));
  for (const w of B) if (w.length >= 2 && w.length <= 3)
    for (let i = 0; i + w.length <= A.length; i++) if (A.slice(i, i + w.length).map(x => x[0]).join("") === w) for (let j = i; j < i + w.length; j++) ok[j] = true;
  return ok.filter(Boolean).length / A.length;
}
// Score de 0 à 2, ou 0 si les noms ne correspondent pas : un nom doit être entièrement retrouvé, l'autre au moins à moitié
function score(a, b) {
  const A = words(a), B = words(b);
  if (!A.length || !B.length) return 0;
  const ca = cover(A, B), cb = cover(B, A);
  return (ca === 1 && cb >= 0.5) || (cb === 1 && ca >= 0.5) ? ca + cb : 0;
}

// Ajoute les cotes réelles (m.o, m.bk) à un match si on le retrouve chez le fournisseur
export function attachOdds(m, events) {
  if (m.race || m.st === "done") return m;
  let ev = null, top = 0;
  for (const e of events) {
    const sh = score(e.home_team, m.h), sa = score(e.away_team, m.a);
    if (sh && sa && sh + sa > top) { ev = e; top = sh + sa; }
  }
  if (!ev) return m;
  const rows = [], bk = [];
  for (const b of ev.bookmakers || []) {
    const out = b.markets?.find(x => x.key === "h2h")?.outcomes;
    if (!out) continue;
    const price = n => out.find(o => o.name === n)?.price ?? null;
    const draw = out.find(o => o.name === "Draw")?.price ?? null;
    rows.push([price(ev.home_team), draw, price(ev.away_team)]);
    bk.push({ key: b.key, title: b.title });
  }
  if (!rows.length || rows.some(r => r[0] == null || r[2] == null)) return m;
  // Si un opérateur n'a pas de cote pour le nul, on retire la colonne pour tous
  if (rows.some(r => r[1] == null)) rows.forEach(r => (r[1] = null));
  return { ...m, o: rows, bk, oddsAt: Date.now(), oddsReal: true };
}
