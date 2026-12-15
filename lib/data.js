import { SAMPLE } from "./sample";
import { sportmonksMatches } from "./sportmonks";

// Point d'entrée unique pour les matchs.
// Sans clé d'API : données d'exemple. Avec SPORTMONKS_TOKEN : le football vient de Sportmonks,
// les autres sports restent en exemple tant qu'aucune API n'est branchée pour eux.
export async function getMatches() {
  if (!process.env.SPORTMONKS_TOKEN) return { matches: SAMPLE, sample: true };
  try {
    const foot = await sportmonksMatches();
    return { matches: [...foot, ...SAMPLE.filter(m => m.s !== "Football")], sample: false };
  } catch (e) {
    console.error("Sportmonks indisponible, retour aux données d'exemple :", e.message);
    return { matches: SAMPLE, sample: true };
  }
}

export async function getMatch(id) {
  const { matches, sample } = await getMatches();
  return { match: matches.find(m => m.id === String(id)) || null, sample };
}
