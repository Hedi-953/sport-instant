import { SAMPLE } from "./sample";
import { sportmonksMatches } from "./sportmonks";
import { apisportsMatches } from "./apisports";
import { withRights } from "./tvrights";
import { oddsEvents, attachOdds, sportKeys } from "./oddsapi";

// Point d'entrée unique pour les matchs.
// - SPORTMONKS_TOKEN : football réel
// - APISPORTS_KEY : basket, rugby, handball, volley, MMA, Formule 1 réels
// Un sport sans source réelle (ou dont la source est en panne) garde ses données d'exemple.
export async function getMatches() {
  const real = [];
  const covered = new Set();

  if (process.env.SPORTMONKS_TOKEN) {
    try { real.push(...await sportmonksMatches()); covered.add("Football"); }
    catch (e) { console.error("Sportmonks indisponible :", e.message); }
  }
  if (process.env.APISPORTS_KEY) {
    try { const r = await apisportsMatches(); real.push(...r.matches); r.sports.forEach(s => covered.add(s)); }
    catch (e) { console.error("API-Sports indisponible :", e.message); }
  }

  const rest = SAMPLE.filter(m => !covered.has(m.s)).map(sampleDrift);
  const order = { live: 0, next: 1, done: 2 };
  real.sort((a, b) => order[a.st] - order[b.st]);
  let matches = [...real.map(withRights), ...rest];

  // Cotes réelles des bookmakers (si ODDS_API_KEY est renseignée)
  if (process.env.ODDS_API_KEY) {
    try {
      const realOnes = matches.filter(m => !rest.includes(m)); // jamais sur les exemples
      const keys = sportKeys(realOnes);
      if (keys.length) { const ev = await oddsEvents(keys); matches = matches.map(m => (rest.includes(m) ? m : attachOdds(m, ev))); }
    }
    catch (e) { console.error("Cotes indisponibles :", e.message); }
  }
  return { matches, sample: rest.length > 0, covered: [...covered] };
}

// Données d'exemple : les cotes des matchs en cours bougent un peu toutes les 30 s,
// pour voir l'effet « cotes en direct » avant de brancher une vraie source.
function sampleDrift(m) {
  if (!m.o || m.st !== "live") return m;
  const t = Math.floor(Date.now() / 30000);
  const o = m.o.map((r, b) => r.map((v, i) => (v == null ? null : Math.max(1.01, Math.round(v * (1 + 0.04 * Math.sin(t * 1.7 + b * 2.1 + i * 1.3)) * 100) / 100))));
  return { ...m, o };
}

export async function getMatch(id) {
  const { matches, covered } = await getMatches();
  const match = matches.find(m => m.id === String(id)) || null;
  return { match, sample: !!match && !covered.includes(match.s) };
}
