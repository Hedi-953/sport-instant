import rights from "@/content/tv-rights.json";

// Complète les chaînes TV d'un match avec la liste des droits TV (content/tv-rights.json),
// pour chaque pays où l'API n'a rien donné. La compétition doit correspondre exactement à un des « noms ».
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9+]+/g, " ").trim();
const INDEX = new Map();
for (const c of rights.competitions || []) {
  const tv = Object.fromEntries(Object.entries(c).filter(([k]) => /^[A-Z]{2}$/.test(k)));
  for (const n of c.noms || []) INDEX.set(norm(n), tv);
}

export function withRights(m) {
  const tv0 = INDEX.get(norm(m.c));
  if (!tv0) return m;
  const tv = { ...m.tv };
  for (const [p, ch] of Object.entries(tv0)) {
    const cur = tv[p] || [];
    if (!cur.length || (cur.length === 1 && cur[0] === "—")) tv[p] = ch;
  }
  return { ...m, tv };
}
