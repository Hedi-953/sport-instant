import { BK } from "./config";
// Fonctions partagées pour lire les cotes d'un match
export function oddsCols(m) {
  const c = m.o[0].map((_, i) => i).filter(i => m.o[0][i] != null);
  const lab = m.ol || ["1 · " + m.h, "Nul", "2 · " + m.a];
  const best = c.map(i => Math.max(...m.o.map(r => r[i])));
  const tot = m.o.map(r => c.reduce((t, i) => t + r[i], 0));
  return { c, lab, best, top: tot.indexOf(Math.max(...tot)) };
}
export const canBet = m => !!m.o && m.st !== "done";

// Nom et code de l'opérateur d'une ligne de cotes (réel si la cote vient de l'API, générique sinon)
export const bkName = (m, b) => m.bk?.[b]?.title || BK[b] || `Opérateur ${b + 1}`;
export const bkKey = (m, b) => m.bk?.[b]?.key || `op${b}`;
// Adresse de redirection (passe par /go pour compter les clics et ajouter le lien d'affiliation)
export const goHref = (m, b) => `/go/${bkKey(m, b)}?m=${encodeURIComponent(m.id)}`;
