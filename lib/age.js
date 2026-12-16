// Âge en années révolues à partir d'une date « AAAA-MM-JJ »
export function ageOf(d) {
  if (!d) return null;
  const b = new Date(d + "T12:00:00"), n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return a;
}
export const MIN_PRONOS = 15;
export const MIN_ODDS = 18;
export const PSEUDO_RE = /^[A-Za-z0-9#_-]{3,20}$/;
export const PSEUDO_HELP = "3 à 20 caractères : lettres, chiffres et # - _ (pas d'espace ni d'accent)";
