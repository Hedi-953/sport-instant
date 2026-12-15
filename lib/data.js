import { SAMPLE } from "./sample";
import { sportmonksMatches } from "./sportmonks";
import { apisportsMatches } from "./apisports";
import { withRights } from "./tvrights";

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

  const rest = SAMPLE.filter(m => !covered.has(m.s));
  const order = { live: 0, next: 1, done: 2 };
  real.sort((a, b) => order[a.st] - order[b.st]);
  return { matches: [...real.map(withRights), ...rest], sample: rest.length > 0, covered: [...covered] };
}

export async function getMatch(id) {
  const { matches, covered } = await getMatches();
  const match = matches.find(m => m.id === String(id)) || null;
  return { match, sample: !!match && !covered.includes(match.s) };
}
