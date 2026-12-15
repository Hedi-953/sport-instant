// Fonctions partagées pour lire les cotes d'un match
export function oddsCols(m) {
  const c = m.o[0].map((_, i) => i).filter(i => m.o[0][i] != null);
  const lab = m.ol || ["1 · " + m.h, "Nul", "2 · " + m.a];
  const best = c.map(i => Math.max(...m.o.map(r => r[i])));
  const tot = m.o.map(r => c.reduce((t, i) => t + r[i], 0));
  return { c, lab, best, top: tot.indexOf(Math.max(...tot)) };
}
export const canBet = m => !!m.o && m.st !== "done";
