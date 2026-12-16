import { getMatches } from "./data";
import { COMP, sampleForm, rnd } from "./sample";
import { TEAM } from "./config";
import { slugify } from "./slug";
import { smStats, smH2H, smTeamFixtures, smStandings, smTeam, smSearch } from "./sportmonks";
import { getArticles } from "./articles";
import { norm } from "./slug";

// Nom court de la compétition : « Ligue 1, 16e journée » → « Ligue 1 »
export const compName = m => String(m.c || "").split(",")[0].trim();

const DAYS = ["sam. 19/12", "mar. 22/12", "sam. 2/1", "mer. 6/1", "dim. 10/1"];
const PAST = ["sam. 12/12", "mer. 9/12", "sam. 5/12", "mar. 1/12", "sam. 28/11"];
const resOf = (x, s1, s2) => (s1 > s2 ? "V" : s1 < s2 ? "D" : "N");

// Tout ce qu'on connaît : compétitions et équipes (réelles d'abord, exemples ensuite)
export async function catalog() {
  const { matches, covered } = await getMatches();
  const comps = new Map(), teams = new Map();
  for (const m of matches) {
    if (m.race || !TEAM[m.s]) continue;
    const real = covered.includes(m.s), c = compName(m);
    if (!comps.has(slugify(c))) comps.set(slugify(c), { name: c, s: m.s, real, lid: m.lid, sid: m.sid });
    for (const [n, id] of [[m.h, m.hid], [m.a, m.aid]])
      if (!teams.has(slugify(n))) teams.set(slugify(n), { name: n, s: m.s, comp: c, real, id, sid: m.sid });
  }
  for (const [c, C] of Object.entries(COMP)) {
    if (covered.includes(C.s)) continue; // ce sport a des données réelles : pas d'exemples
    if (!comps.has(slugify(c))) comps.set(slugify(c), { name: c, s: C.s, real: false });
    for (const [n] of C.t) if (!teams.has(slugify(n))) teams.set(slugify(n), { name: n, s: C.s, comp: c, real: false });
  }
  return { matches, comps, teams, covered };
}

async function standingsFor(comp) {
  if (comp.real && comp.sid) {
    try { return (await smStandings(comp.sid)).map(r => ({ name: r.name, pts: r.pts })); } catch (e) { console.error("Classement indisponible :", e.message); }
    return null;
  }
  const C = COMP[comp.name];
  return C ? C.t.map(([name, pts]) => ({ name, pts, form: sampleForm(name).slice(-3) })) : null;
}

export async function getCompetition(slug) {
  const { matches, comps } = await catalog();
  const comp = comps.get(slug);
  if (!comp) return null;
  const today = matches.filter(m => compName(m) === comp.name);
  const table = await standingsFor(comp);
  let next = [], last = [];
  if (!comp.real && table && table.length > 3) {
    const n = table.map(r => r.name);
    next = [0, 1, 2].map(i => ({ date: DAYS[i], label: `${n[(i * 2 + 1) % n.length]} – ${n[(i * 2 + 2) % n.length]}` }));
    last = [0, 1, 2].map(i => ({ date: PAST[i], label: `${n[i]} – ${n[n.length - 1 - i]}`, score: comp.s === "Basket" ? `${105 + i * 3} – ${98 + i}` : `${2 - (i % 2)} – ${i % 2}` }));
  }
  return { ...comp, slug, today, table, unit: COMP[comp.name]?.u || "Pts", next, last };
}

// Adresse d'une équipe trouvée par la recherche : /equipe/sm-123-nom-de-l-equipe
export const smTeamSlug = (id, name) => `sm-${id}-${slugify(name || "equipe")}`;

async function teamFromSportmonks(slug) {
  const id = Number((slug.match(/^sm-(\d+)/) || [])[1]);
  if (!id || !process.env.SPORTMONKS_TOKEN) return null;
  const t = await smTeam(id).catch(() => null);
  if (!t) return null;
  const fx = await smTeamFixtures(id).catch(() => []);
  // Championnat principal : la saison qui revient le plus souvent dans ses matchs
  const count = {};
  for (const x of fx) if (x.sid) count[x.sid] = (count[x.sid] || 0) + 1;
  const sid = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0];
  const comp = fx.find(x => String(x.sid) === String(sid))?.c || t.country || "Football";
  return { name: t.name, s: "Football", comp, real: true, id, sid };
}

export async function getTeam(slug) {
  const { matches, teams, comps } = await catalog();
  let team = teams.get(slug);
  if (!team && slug.startsWith("sm-")) {
    team = await teamFromSportmonks(slug);
    if (team && !comps.has(slugify(team.comp))) comps.set(slugify(team.comp), { name: team.comp, s: "Football", real: true, sid: team.sid });
  }
  if (!team) return null;
  const today = matches.filter(m => !m.race && (m.h === team.name || m.a === team.name));
  const comp = comps.get(slugify(team.comp)) || { name: team.comp, real: false };
  const table = await standingsFor(comp);
  let next = [], last = [], form = [];
  if (team.real && team.id) {
    try {
      const fx = await smTeamFixtures(team.id);
      next = fx.filter(x => x.st === "next").slice(0, 5).map(x => ({ date: x.date, label: `${x.h} – ${x.a}`, hour: x.hour, id: x.id }));
      last = fx.filter(x => x.st === "done").reverse().slice(0, 5).map(x => {
        const home = x.hid === team.id, r = home ? resOf(0, x.sh, x.sa) : resOf(0, x.sa, x.sh);
        return { date: x.date, label: `${x.h} – ${x.a}`, score: `${x.sh} – ${x.sa}`, r, id: x.id };
      });
      form = last.map(x => x.r).reverse();
    } catch (e) { console.error("Matchs de l'équipe indisponibles :", e.message); }
  } else if (table) {
    const o = table.map(r => r.name).filter(n => n !== team.name), fb = team.s !== "Basket";
    form = sampleForm(team.name);
    next = o.slice(0, 4).map((x, i) => ({ date: DAYS[i], label: i % 2 ? `${x} – ${team.name}` : `${team.name} – ${x}`, hour: ["21:00", "18:00", "20:45", "17:00"][i] }));
    last = o.slice(-4).map((x, i) => {
      const r = form[i], a = fb ? 1 + rnd(team.name + x, 3) : 100 + rnd(team.name + x, 20), b = r === "V" ? a - (fb ? 1 : 6) : r === "N" ? a : a + (fb ? 1 : 5);
      return { date: PAST[i], label: `${team.name} – ${x}`, score: `${a} – ${Math.max(0, b)}`, r };
    });
  }
  return { ...team, slug, compSlug: slugify(comp.name), today, table, unit: COMP[comp.name]?.u || "Pts", next, last, form };
}

// Statistiques, forme et face-à-face d'un match
export async function getMatchExtra(m, sample) {
  if (m.race || !TEAM[m.s]) return null;
  if (!sample && String(m.id).startsWith("sm-") && m.hid && m.aid) {
    const out = { stats: [], formH: [], formA: [], h2h: [], sample: false };
    const form = async id => (await smTeamFixtures(id)).filter(x => x.st === "done").slice(-5).map(x => (x.hid === id ? resOf(0, x.sh, x.sa) : resOf(0, x.sa, x.sh)));
    const [s, fh, fa, h] = await Promise.allSettled([m.st === "next" ? [] : smStats(m.id), form(m.hid), form(m.aid), smH2H(m.hid, m.aid)]);
    if (s.status === "fulfilled") out.stats = s.value;
    if (fh.status === "fulfilled") out.formH = fh.value;
    if (fa.status === "fulfilled") out.formA = fa.value;
    if (h.status === "fulfilled") out.h2h = h.value.map(x => ({ date: x.date, label: `${x.h} ${x.sh} – ${x.sa} ${x.a}` }));
    return out;
  }
  if (!sample) return null; // sport réel sans détail disponible chez le fournisseur
  const k = String(m.id), fb = m.s === "Football";
  let stats = [];
  if (m.st !== "next") {
    const rows = fb ? [["Possession", 45 + rnd(k + "p", 16), "%"], ["Tirs", 9 + rnd(k + "t", 9)], ["Tirs cadrés", 2 + rnd(k + "c", 5)], ["Corners", 2 + rnd(k + "k", 8)]]
      : m.s === "Basket" ? [["Réussite aux tirs", 40 + rnd(k + "p", 12), "%"], ["Rebonds", 38 + rnd(k + "r", 12)], ["Passes décisives", 20 + rnd(k + "a", 10)]]
      : [["Réussite aux tirs", 50 + rnd(k + "p", 20), "%"], ["Fautes", 8 + rnd(k + "f", 8)]];
    stats = rows.map(([l, v, u]) => [l, v, u ? 100 - v : Math.max(1, v - 3 + rnd(k + l, 7)), u || ""]);
  }
  const h2h = ["2025", "2025", "2024", "2024", "2023"].map((y, i) => {
    const a = rnd(k + "h" + i, fb ? 4 : 30) + (fb ? 0 : 90), b = rnd(k + "a" + i, fb ? 4 : 30) + (fb ? 0 : 90);
    return { date: y, label: i % 2 ? `${m.a} ${b} – ${a} ${m.h}` : `${m.h} ${a} – ${b} ${m.a}` };
  });
  return { stats, formH: sampleForm(m.h), formA: sampleForm(m.a), h2h, sample: true };
}

// Index de recherche : équipes, compétitions, joueurs, athlètes et courses
export async function searchIndex() {
  const { matches, comps, teams } = await catalog();
  const out = [], seen = new Set();
  const add = (n, k, href, sub) => { const key = k + n; if (n && !seen.has(key)) { seen.add(key); out.push({ n, k, href, sub }); } };
  for (const [slug, c] of comps) add(c.name, "Compétition", `/competition/${slug}`, c.s);
  for (const [slug, t] of teams) add(t.name, "Équipe", `/equipe/${slug}`, t.comp);
  for (const m of matches) {
    const href = `/match/${m.id}`, sub = m.race ? m.c : `${m.h} – ${m.a}`;
    if (m.race) add(m.h, "Course", href, m.c);
    else if (!TEAM[m.s]) { add(m.h, "Athlète", href, m.c); add(m.a, "Athlète", href, m.c); }
    const players = [...(m.lu ? [...m.lu.h, ...m.lu.a] : []), ...(m.ev || []).map(e => (String(e[2]).match(/^([^(]+?) \(/) || [])[1])];
    for (const p of players) if (p) add(p.trim(), "Joueur", href, sub);
  }
  return out;
}

// Recherche complète : matchs du jour, classements, articles, puis base Sportmonks (équipes et joueurs du monde entier selon l'abonnement)
const ALIAS = { psg: "paris s", om: "marseille", ol: "lyon", losc: "lille", ogcn: "nice", barca: "barcelon", "man u": "manchester united", city: "manchester city", celts: "celtics", lakers: "lakers" };
export async function search(q) {
  const nq = norm(q).trim();
  const alt = ALIAS[nq];
  const hit = n => norm(n).includes(nq) || (alt && norm(n).includes(alt));
  const local = (await searchIndex()).filter(i => hit(i.n));
  const arts = getArticles().filter(a => norm(`${a.title} ${a.excerpt || ""}`).includes(nq)).slice(0, 4)
    .map(a => ({ n: a.title, k: "Article", href: `/articles/${a.slug}`, sub: a.sport ? `Article · ${a.sport}` : "Article" }));
  let remote = [];
  try {
    const { teams } = await catalog();
    const found = await smSearch(alt || q);
    console.log(`Recherche « ${q} » : ${found.length} résultat(s) Sportmonks`);
    remote = found.map(r => {
      if (r.k === "Compétition") return null; // pas encore de page pour une compétition hors des matchs suivis
      if (!r.smTeam) return null;
      const known = teams.get(slugify(r.teamName || r.n));
      return { n: r.n, k: r.k, sub: r.sub, href: known ? `/equipe/${slugify(r.teamName || r.n)}` : `/equipe/${smTeamSlug(r.smTeam, r.teamName || r.n)}` };
    }).filter(Boolean);
  } catch (e) { console.error("Recherche Sportmonks indisponible :", e.message); }
  const seen = new Set(), out = [];
  for (const r of [...local, ...remote, ...arts]) { const k = r.k + norm(r.n); if (!seen.has(k)) { seen.add(k); out.push(r); } }
  const rank = r => { const i = Math.max(norm(r.n).indexOf(nq), alt ? norm(r.n).indexOf(alt) : -1); return (i === 0 ? 0 : i > 0 ? 1 : 2) * 100 + r.n.length; };
  return out.sort((a, b) => rank(a) - rank(b)).slice(0, 12);
}
