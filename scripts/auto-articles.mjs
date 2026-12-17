// Articles automatiques, un par match : avant-match, compositions, résultat, faits marquants.
// Lancé toutes les 12 h par GitHub (.github/workflows/auto-articles.yml), ou à la main :
//   SPORTMONKS_TOKEN=... APISPORTS_KEY=... node scripts/auto-articles.mjs
// Options : --dry (n'écrit rien, affiche ce qui changerait).
//
// Règles :
// - Uniquement des faits venant des API (Sportmonks pour le foot, API-Sports pour le reste).
//   Rien n'est inventé : un match sans données suffisantes n'a pas d'article.
// - Chaque article garde une « empreinte » des données du match. Si les données n'ont pas
//   changé depuis le dernier passage, le fichier n'est pas touché (même date de mise à jour).
// - Réglages (sports, compétitions, maximum par passage, arrêt) : content/auto-articles.json.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import matter from "gray-matter";
import { isBig, writeLong } from "./long-article.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DIR = path.join(ROOT, "content/articles");
const CONF = JSON.parse(fs.readFileSync(path.join(ROOT, "content/auto-articles.json"), "utf8"));
const RIGHTS = JSON.parse(fs.readFileSync(path.join(ROOT, "content/tv-rights.json"), "utf8"));
const DRY = process.argv.includes("--dry");
const TZ = "Europe/Paris";

// ---------- Outils ----------
const LAT = { ø: "o", æ: "ae", œ: "oe", ß: "ss", ł: "l", đ: "d", ð: "d", þ: "th", ı: "i" };
export const slugify = s => String(s).toLowerCase().replace(/[øæœßłđðþı]/g, c => LAT[c]).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9+]+/g, " ").trim();
const parisDay = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
const addDays = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const fmt = (iso, o) => new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, ...o }).format(new Date(iso));
export const longDate = iso => fmt(iso, { weekday: "long", day: "numeric", month: "long" });
export const hourOf = iso => fmt(iso, { hour: "2-digit", minute: "2-digit" }).replace(":", "h");
const shortDate = iso => fmt(iso, { day: "2-digit", month: "2-digit" });
// Horodatage lisible et triable, heure de Paris : 2026-12-16T18:00+01:00
export function stamp(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZoneName: "longOffset" }).formatToParts(d).map(x => [x.type, x.value]));
  const off = p.timeZoneName.replace("GMT", "") || "+00:00";
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}${off}`;
}
const hash = o => crypto.createHash("sha1").update(JSON.stringify(o)).digest("hex").slice(0, 12);
const sleep = ms => new Promise(r => setTimeout(r, ms));

export function covered(sport, comp) {
  const list = CONF.competitions?.[sport];
  if (!list) return false;
  // « -G League » exclut une compétition, même si un autre mot de la liste la couvre
  if (list.some(x => x.startsWith("-") && norm(comp).includes(norm(x.slice(1))))) return false;
  return list.some(x => x === "*" || (!x.startsWith("-") && norm(comp).includes(norm(x))));
}

function tvFrance(comp) {
  for (const c of RIGHTS.competitions || []) if ((c.noms || []).some(n => norm(n) === norm(comp))) return (c.FR || []).map(x => x.replace(/^\*/, ""));
  return [];
}

// ---------- Football : Sportmonks ----------
const SM = "https://api.sportmonks.com/v3/football";
async function sm(p, include) {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const sep = p.includes("?") ? "&" : "?";
    const res = await fetch(`${SM}/${p}${sep}include=${include}&per_page=50&page=${page}&api_token=${process.env.SPORTMONKS_TOKEN}`);
    if (!res.ok) throw new Error(`Sportmonks ${p} HTTP ${res.status}`);
    const j = await res.json();
    if (!Array.isArray(j.data)) return j.data;
    out.push(...j.data);
    if (!j.pagination?.has_more) break;
  }
  return out;
}

const SM_FULL = "participants;scores;state;league;round;venue;events.type;lineups;formations;statistics";
const SM_BASE = "participants;scores;state;league;events.type;lineups";
const SM_DONE = ["FT", "AET", "FT_PEN", "AWARDED"];
const SM_NEXT = ["NS", "TBA"];
const SM_OFF = { POSTPONED: "reporté", CANCELLED: "annulé", ABANDONED: "arrêté", SUSPENDED: "suspendu", INTERRUPTED: "interrompu", DELETED: "annulé", WALKOVER: "gagné par forfait" };
const EV = {
  GOAL: "But", OWNGOAL: "But contre son camp", PENALTY: "But sur penalty", MISSED_PENALTY: "Penalty manqué",
  REDCARD: "Carton rouge", YELLOWREDCARD: "Expulsion (deuxième jaune)", YELLOWCARD: "Carton jaune",
};
const STAT_TYPES = [[45, "Possession", "%"], [42, "Tirs", ""], [86, "Tirs cadrés", ""], [34, "Corners", ""], [56, "Fautes", ""]];

export function smFacts(f) {
  const side = loc => f.participants?.find(p => p.meta?.location === loc) || {};
  const h = side("home"), a = side("away");
  const sc = (desc, loc) => (f.scores || []).find(s => s.description === desc && s.score?.participant === loc)?.score?.goals;
  const code = f.state?.developer_name || "NS";
  const etat = SM_NEXT.includes(code) ? "next" : SM_DONE.includes(code) ? "done" : SM_OFF[code] ? "off" : "live";
  const team = id => (id === h.id ? h.name : id === a.id ? a.name : "");
  const events = (f.events || [])
    .map(e => ({ k: e.type?.developer_name || "", min: e.minute, add: e.extra_minute, who: e.player_name || "", pass: e.related_player_name || "", team: team(e.participant_id) }))
    .filter(e => EV[e.k] && e.who)
    .sort((x, y) => (x.min ?? 0) - (y.min ?? 0) || (x.add ?? 0) - (y.add ?? 0))
    .map(e => [e.min == null ? "" : `${e.min}${e.add ? `+${e.add}` : ""}'`, EV[e.k], e.who, e.k === "GOAL" ? e.pass : "", e.team]);
  const xi = id => (f.lineups || []).filter(l => l.team_id === id && l.type_id === 11).sort((x, y) => (x.formation_position ?? 99) - (y.formation_position ?? 99)).map(l => l.player_name).filter(Boolean);
  const lh = xi(h.id), la = xi(a.id);
  const form = id => f.formations?.find(x => x.participant_id === id)?.formation || "";
  const stats = etat === "done"
    ? STAT_TYPES.map(([t, l, u]) => {
      const v = id => (f.statistics || []).find(s => s.type_id === t && s.participant_id === id)?.data?.value;
      return [l, v(h.id), v(a.id), u];
    }).filter(r => r[1] != null && r[2] != null)
    : [];
  const comp = f.league?.name || "Football";
  const started = etat === "live" || etat === "done";
  return {
    src: "Sportmonks", id: `sm-${f.id}`, sport: "Football", comp,
    journee: f.round?.name ? String(f.round.name) : "",
    h: h.name || "", a: a.name || "", hid: h.id, aid: a.id, season: f.season_id,
    kickoff: f.starting_at_timestamp ? new Date(f.starting_at_timestamp * 1000).toISOString() : new Date(String(f.starting_at).replace(" ", "T") + "Z").toISOString(),
    etat, etatTxt: SM_OFF[code] || "",
    score: started && sc("CURRENT", "home") != null ? [sc("CURRENT", "home"), sc("CURRENT", "away")] : null,
    mt: started && sc("1ST_HALF", "home") != null ? [sc("1ST_HALF", "home"), sc("1ST_HALF", "away")] : null,
    venue: f.venue?.name ? [f.venue.name, f.venue.city_name].filter(Boolean).join(", ") : "",
    tv: tvFrance(comp),
    events,
    compos: lh.length >= 7 && la.length >= 7 ? { h: lh, a: la, fh: form(h.id), fa: form(a.id) } : null,
    stats,
  };
}

async function footballFacts(from, to) {
  if (!process.env.SPORTMONKS_TOKEN) return [];
  let list;
  try { list = await sm(`fixtures/between/${from}/${to}`, SM_FULL); }
  catch (e) { console.warn(`${e.message} : nouvel essai avec moins de détails`); list = await sm(`fixtures/between/${from}/${to}`, SM_BASE); }
  console.log(`Sportmonks : ${list.length} matchs du ${from} au ${to}`);
  return list.map(smFacts).filter(m => m.h && m.a && covered("Football", m.comp));
}

// Compléments d'avant-match (seulement quand un article est créé ou modifié)
const standingsCache = new Map();
async function smStandings(season) {
  if (!season) return [];
  if (!standingsCache.has(season)) {
    standingsCache.set(season, sm(`standings/seasons/${season}`, "participant").then(d => (Array.isArray(d) ? d : [])).catch(() => []));
  }
  return standingsCache.get(season);
}
async function footballExtras(m) {
  const [table, h2h] = await Promise.all([
    smStandings(m.season),
    sm(`fixtures/head-to-head/${m.hid}/${m.aid}`, "participants;scores;state").catch(() => []),
  ]);
  const row = id => { const r = table.find(x => x.participant_id === id); return r ? { pos: r.position, pts: r.points } : null; };
  const past = (Array.isArray(h2h) ? h2h : []).map(smFacts).filter(x => x.etat === "done" && x.score && x.id !== m.id)
    .sort((x, y) => y.kickoff.localeCompare(x.kickoff)).slice(0, 5)
    .map(x => ({ date: x.kickoff, h: x.h, a: x.a, s: x.score }));
  return { rank: { h: row(m.hid), a: row(m.aid) }, h2h: past };
}

// ---------- Autres sports : API-Sports ----------
const AS = [
  { s: "Basket", host: "v1.basketball.api-sports.io", path: "games" },
  { s: "Rugby", host: "v1.rugby.api-sports.io", path: "games" },
  { s: "Handball", host: "v1.handball.api-sports.io", path: "games" },
  { s: "Volley", host: "v1.volleyball.api-sports.io", path: "games" },
  { s: "MMA", host: "v1.mma.api-sports.io", path: "fights" },
  { s: "Sport auto", host: "v1.formula-1.api-sports.io", path: "races" },
];
const AS_DONE = ["FT", "AOT", "AP", "AET", "PEN", "Finished", "Completed"];
const AS_NEXT = ["NS", "TBD", "Scheduled"];
const AS_OFF = { POST: "reporté", PST: "reporté", Postponed: "reporté", CANC: "annulé", Cancelled: "annulé", ABD: "arrêté", AWD: "attribué sur tapis vert", WO: "gagné par forfait" };

async function asCall(host, p) {
  const res = await fetch(`https://${host}/${p}`, { headers: { "x-apisports-key": process.env.APISPORTS_KEY } });
  if (!res.ok) throw new Error(`${host} HTTP ${res.status}`);
  const j = await res.json();
  if (j.errors && Object.keys(j.errors).length) throw new Error(`${host} ${JSON.stringify(j.errors)}`);
  await sleep(7000); // plan gratuit : 10 requêtes par minute
  return j.response || [];
}

const asState = short => (AS_OFF[short] ? "off" : AS_NEXT.includes(short) ? "next" : AS_DONE.includes(short) ? "done" : "live");
const tot = v => (v && typeof v === "object" ? v.total ?? null : v ?? null);
const PERIODS = { Basket: ["quarter_1", "quarter_2", "quarter_3", "quarter_4", "over_time"], Rugby: ["first", "second", "overtime"], Handball: ["first", "second"], Volley: ["first", "second", "third", "fourth", "fifth"] };
const PERIOD_NAMES = { Basket: ["1er quart-temps", "2e quart-temps", "3e quart-temps", "4e quart-temps", "Prolongation(s)"], Rugby: ["1re mi-temps", "2e mi-temps", "Prolongation"], Handball: ["1re mi-temps", "2e mi-temps"], Volley: ["1er set", "2e set", "3e set", "4e set", "5e set"] };

export function asGameFacts(s, g) {
  const short = g.status?.short || g.status;
  const etat = asState(short);
  const sh = tot(g.scores?.home), sa = tot(g.scores?.away);
  const parts = (PERIODS[s] || []).map((k, i) => {
    const ph = s === "Basket" ? g.scores?.home?.[k] : g.periods?.[k]?.home;
    const pa = s === "Basket" ? g.scores?.away?.[k] : g.periods?.[k]?.away;
    return ph == null || pa == null ? null : [PERIOD_NAMES[s][i], ph, pa];
  }).filter(Boolean);
  return {
    src: "API-Sports", id: `as-${slugify(s)}-${g.id}`, gid: g.id, lid: g.league?.id, season: g.league?.season, sport: s, comp: g.league?.name || s,
    pays: g.country?.name || "", journee: g.week ? String(g.week) : "",
    h: g.teams?.home?.name || "", a: g.teams?.away?.name || "",
    kickoff: new Date(g.date || g.timestamp * 1000).toISOString(),
    etat, etatTxt: AS_OFF[short] || "",
    score: etat !== "next" && sh != null && sa != null ? [sh, sa] : null,
    parts, venue: typeof g.venue === "string" ? g.venue : g.venue?.name || "",
    tv: tvFrance(g.league?.name),
  };
}

export function asFightFacts(f) {
  const short = f.status?.short;
  const etat = asState(short);
  const w = f.fighters?.first?.winner ? f.fighters.first.name : f.fighters?.second?.winner ? f.fighters.second.name : "";
  return {
    src: "API-Sports", id: `as-mma-${f.id}`, sport: "MMA", comp: f.slug || "MMA", categorie: f.category || "",
    h: f.fighters?.first?.name || "", a: f.fighters?.second?.name || "",
    kickoff: new Date(f.date).toISOString(), etat, etatTxt: AS_OFF[short] || "",
    vainqueur: etat === "done" ? w : "", main: !!f.is_main,
  };
}

export function asRaceFacts(r, ranking = []) {
  const etat = asState(r.status);
  return {
    src: "API-Sports", id: `as-f1-${r.id}`, sport: "Sport auto", comp: r.competition?.name || "Formule 1",
    type: r.type || "Course", h: r.competition?.name || "Grand Prix", a: r.circuit?.name || "",
    lieu: [r.competition?.location?.city, r.competition?.location?.country].filter(Boolean).join(", "),
    kickoff: new Date(r.date).toISOString(), etat, etatTxt: AS_OFF[r.status] || "",
    tours: r.laps?.total || null,
    classement: ranking.slice(0, 10).map(x => [x.position, x.driver?.name, x.team?.name, x.time || ""]),
  };
}

async function otherFacts(days) {
  if (!process.env.APISPORTS_KEY) return [];
  const out = [];
  for (const { s, host, path: p } of AS) {
    if (!CONF.competitions?.[s]) continue;
    try {
      for (const d of days) {
        const list = await asCall(host, `${p}?date=${d}&timezone=${TZ}`);
        console.log(`API-Sports ${s} ${d} : ${list.length} matchs (toutes compétitions)`);
        if (s === "MMA") out.push(...list.map(asFightFacts).filter(m => covered(s, m.comp)));
        else if (s === "Sport auto") {
          for (const r of list) {
            if (!covered(s, r.competition?.name || "")) continue;
            // Seules les courses et sprints terminés ont un article (avec le classement)
            if (!/race|sprint/i.test(r.type || "") || asState(r.status) !== "done") continue;
            const ranking = await asCall(host, `rankings/races?race=${r.id}`).catch(() => []);
            out.push(asRaceFacts(r, ranking));
          }
        } else out.push(...list.map(g => asGameFacts(s, g)).filter(m => m.h && m.a && covered(s, m.comp)));
      }
    } catch (e) { console.warn(`${s} ignoré : ${e.message}`); }
  }
  return out;
}

// Compléments pour les articles longs du basket : stats des joueurs et des équipes, classement
const BASKET = "v1.basketball.api-sports.io";
const strip = o => JSON.parse(JSON.stringify(o, (k, v) => (/^(id|logo|image|photo|flag)$/.test(k) ? undefined : v)));
async function basketExtras(m) {
  const [players, teams, table] = await Promise.all([
    asCall(BASKET, `games/statistics/players?id=${m.gid}`).catch(() => []),
    asCall(BASKET, `games/statistics/teams?id=${m.gid}`).catch(() => []),
    m.lid && m.season ? asCall(BASKET, `standings?league=${m.lid}&season=${m.season}`).catch(() => []) : [],
  ]);
  const rows = (Array.isArray(table) ? table.flat() : []).filter(r => [m.h, m.a].includes(r.team?.name));
  return { stats_joueurs: strip(players).slice(0, 40), stats_equipes: strip(teams), classement: strip(rows) };
}

// ---------- Rédaction (uniquement à partir des faits) ----------
const COLORS = { Football: ["#0d1b3d", "#00d6b9"], Basket: ["#13234a", "#ff6b5b"], Rugby: ["#0d1b3d", "#ff6b5b"], Handball: ["#13234a", "#00d6b9"], Volley: ["#0d1b3d", "#ffc94d"], MMA: ["#13234a", "#ff6b5b"], "Sport auto": ["#0d1b3d", "#ff6b5b"] };
const ord = n => (n === 1 ? "1er" : `${n}e`);
const de = s => (/^[aeiouyhéèêàâîôûAEIOUYHÉÈÊÀÂÎÔÛ]/.test(s) ? `d'${s}` : `de ${s}`);
const bullets = a => a.map(x => `- ${x}`).join("\n");
const vs = m => `${m.h} – ${m.a}`;
const scoreLine = m => `${m.h} ${m.score[0]}-${m.score[1]} ${m.a}`;

function winnerSentence(m) {
  const [x, y] = m.score;
  if (x === y) return `${m.h} et ${m.a} se quittent sur un match nul (${x}-${y})`;
  const [w, l, a, b] = x > y ? [m.h, m.a, x, y] : [m.a, m.h, y, x];
  const verb = m.sport === "Volley" ? `s'impose face à ${l}, ${a} sets à ${b}` : `bat ${l} ${a} à ${b}`;
  return `${w} ${verb}`;
}

// Est-ce qu'il y a assez de faits pour un article utile ?
export function worth(m, exists) {
  if (m.etat === "off") return exists;          // on ne crée pas d'article pour un match reporté, on met à jour l'existant
  if (m.sport === "MMA") return m.etat === "done" && !!m.vainqueur;
  if (m.sport === "Sport auto") return m.classement.length >= 3;
  if (m.etat === "done") return !!m.score;
  if (m.etat === "live") return exists || (m.sport === "Football" && m.events?.length > 0);
  // Avant-match : seulement le foot, dans les prochaines heures, avec du contenu réel
  if (m.sport !== "Football") return exists;
  const hours = (new Date(m.kickoff) - Date.now()) / 36e5;
  if (hours > (CONF.avant_match_heures || 48) || hours < -3) return exists;
  return exists || !!m.compos || !!(m.x?.rank?.h && m.x?.rank?.a) || (m.x?.h2h?.length || 0) >= 2;
}

export function phase(m) {
  if (m.etat === "off") return "off";
  if (m.etat === "done") return "resultat";
  if (m.etat === "live") return "direct";
  return m.compos ? "compos" : "avant";
}

export function title(m) {
  if (m.sport === "Sport auto") return `${m.h} : le classement ${/sprint/i.test(m.type) ? "du sprint" : "de la course"}`;
  if (m.sport === "MMA") return `${m.h} contre ${m.a} : ${m.vainqueur ? `victoire de ${m.vainqueur}` : "le combat"}`;
  switch (phase(m)) {
    case "off": return `${vs(m)} : match ${m.etatTxt}`;
    case "resultat": return `${scoreLine(m)} : le résumé du match`;
    case "direct": return m.score ? `${vs(m)} en direct (${m.score[0]}-${m.score[1]})` : `${vs(m)} en direct`;
    case "compos": return `${vs(m)} : les compositions officielles`;
    default: return `${vs(m)} : l'avant-match (${m.comp})`;
  }
}

export function excerpt(m) {
  const when = `${longDate(m.kickoff)} à ${hourOf(m.kickoff)}`;
  if (m.sport === "Sport auto") return `${m.classement[0][1]} remporte ${/sprint/i.test(m.type) ? "le sprint" : "la course"} devant ${m.classement[1][1]} et ${m.classement[2][1]}.`;
  if (m.sport === "MMA") return `${m.vainqueur} remporte son combat${m.categorie ? ` (${m.categorie})` : ""} lors de ${m.comp}.`;
  switch (phase(m)) {
    case "off": return `Match ${m.etatTxt} : ${vs(m)} (${m.comp}) était prévu ${when}.`;
    case "resultat": return `${winnerSentence(m)} en ${m.comp}.`;
    case "direct": return `Le match ${de(m.comp)} est en cours${m.score ? ` : ${m.score[0]}-${m.score[1]}` : ""}.`;
    case "compos": return `Les onze de départ sont connus pour ce match ${de(m.comp)}, ${when}.`;
    default: {
      const inside = [m.x?.rank?.h && m.x?.rank?.a && "le classement", m.x?.h2h?.length && "les derniers face-à-face", m.tv?.length && "les chaînes TV"].filter(Boolean);
      const list = inside.length > 1 ? `${inside.slice(0, -1).join(", ")} et ${inside.at(-1)}` : inside[0];
      return `${m.comp} : ${vs(m)}, ${when}.${list ? ` Au programme : ${list}.` : ""}`;
    }
  }
}

export function body(m, historique, long = null) {
  const out = [];
  if (long) out.push(long);
  const when = `${longDate(m.kickoff)} à ${hourOf(m.kickoff)} (heure de Paris)`;

  if (m.sport === "Sport auto") {
    out.push(`${m.h}${m.a ? `, sur le circuit ${m.a}` : ""}${m.lieu ? ` (${m.lieu})` : ""}, ${longDate(m.kickoff)}. ${excerpt(m)}`);
    out.push(`## Le classement`, `| Pos. | Pilote | Écurie | Temps |\n|---|---|---|---|\n${m.classement.map(r => `| ${r[0]} | ${r[1]} | ${r[2] || ""} | ${r[3] || ""} |`).join("\n")}`);
    if (m.tours) out.push(`Distance de la course : ${m.tours} tours.`);
  } else if (m.sport === "MMA") {
    out.push(`${excerpt(m)} Le combat opposait ${m.h} à ${m.a}, ${longDate(m.kickoff)}.`);
    out.push(`## La fiche du combat`, bullets([`Événement : ${m.comp}`, m.categorie && `Catégorie : ${m.categorie}`, `Vainqueur : ${m.vainqueur}`, m.main && "Combat principal de la soirée"].filter(Boolean)));
  } else {
    // Introduction selon l'avancement du match
    const p = phase(m);
    if (long) { /* l'article long sert d'introduction */ }
    else if (p === "resultat") out.push(`${winnerSentence(m)}${/^\d+$/.test(m.journee) ? ` lors de la ${ord(+m.journee)} journée ${de(m.comp)}` : ` en ${m.comp}`}, ${longDate(m.kickoff)}.${m.mt ? ` À la pause, le score était de ${m.mt[0]}-${m.mt[1]}.` : ""}`);
    else if (p === "direct") out.push(`Le match ${vs(m)} est en cours${m.score ? `, avec un score de ${m.score[0]}-${m.score[1]} au moment de cette mise à jour` : ""}. Cet article est complété à chaque nouveauté.`);
    else if (p === "off") out.push(`Le match ${vs(m)}, prévu ${when} en ${m.comp}, est ${m.etatTxt}.`);
    else out.push(`${m.h} reçoit ${m.a} ${when}, en ${m.comp}${m.journee && /^\d+$/.test(m.journee) ? ` (${ord(+m.journee)} journée)` : ""}.${m.compos ? " Les compositions officielles sont tombées." : ""}`);

    out.push(`## La fiche du match`, bullets([
      `Compétition : ${m.comp}${m.pays ? ` (${m.pays})` : ""}`,
      `${["Football", "Rugby", "Handball"].includes(m.sport) ? "Coup d'envoi" : "Début"} : ${when}`,
      m.venue && `Lieu : ${m.venue}`,
      m.tv?.length && `À la télévision en France : ${m.tv.join(", ")}`,
      m.score && `Score${p === "direct" ? " provisoire" : " final"} : ${scoreLine(m)}`,
      m.mt && `Score à la mi-temps : ${m.mt[0]}-${m.mt[1]}`,
    ].filter(Boolean)));

    if (m.parts?.length) out.push(`## Le score période par période`, `| | ${m.h} | ${m.a} |\n|---|---|---|\n${m.parts.map(r => `| ${r[0]} | ${r[1]} | ${r[2]} |`).join("\n")}`);

    if (m.events?.length) {
      const key = m.events.filter(e => e[1] !== "Carton jaune");
      const yellow = m.events.filter(e => e[1] === "Carton jaune");
      out.push(`## Les faits marquants`);
      if (key.length) out.push(bullets(key.map(e => `${e[0]} ${e[1]} : ${e[2]}${e[4] ? ` (${e[4]})` : ""}${e[3] ? `, passe décisive de ${e[3]}` : ""}`)));
      if (yellow.length) out.push(`Cartons jaunes : ${yellow.map(e => `${e[2]}${e[0] ? ` (${e[0]})` : ""}`).join(", ")}.`);
    }

    if (m.stats?.length) out.push(`## Les statistiques`, `| | ${m.h} | ${m.a} |\n|---|---|---|\n${m.stats.map(r => `| ${r[0]} | ${r[1]}${r[3]} | ${r[2]}${r[3]} |`).join("\n")}`);

    if (m.compos) out.push(`## Les compositions`,
      `**${m.h}**${m.compos.fh ? ` (${m.compos.fh})` : ""} : ${m.compos.h.join(", ")}.`,
      `**${m.a}**${m.compos.fa ? ` (${m.compos.fa})` : ""} : ${m.compos.a.join(", ")}.`);

    const r = m.x?.rank;
    if (r?.h && r?.a && p !== "resultat") out.push(`## Au classement`, `Avant ce match, ${m.h} est ${ord(r.h.pos)} avec ${r.h.pts} points, ${m.a} est ${ord(r.a.pos)} avec ${r.a.pts} points.`);
    if (m.x?.h2h?.length) out.push(`## Les derniers face-à-face`, bullets(m.x.h2h.map(g => `${shortDate(g.date)}/${fmt(g.date, { year: "numeric" })} : ${g.h} ${g.s[0]}-${g.s[1]} ${g.a}`)));
  }

  if (historique.length > 1) out.push(`## Historique des mises à jour`, bullets(historique.map(x => `${x.quand.slice(8, 10)}/${x.quand.slice(5, 7)} à ${x.quand.slice(11, 16).replace(":", "h")} : ${x.quoi}`)));
  out.push(`*Article rédigé automatiquement à partir des données officielles du match (${m.src}). Il est mis à jour quand il y a du nouveau.*`);
  return out.join("\n\n") + "\n";
}

// Ce qui a changé depuis le dernier passage (pour l'historique)
export function track(m) {
  return { etat: m.etat, score: m.score ? m.score.join("-") : "", compos: !!m.compos, evenements: m.events?.length || 0, horaire: m.kickoff, stats: !!m.stats?.length };
}
export function whatsNew(prev, cur, m) {
  if (!prev) return `Publication${phase(m) === "resultat" ? " du résumé" : phase(m) === "compos" ? " avec les compositions" : ""}`;
  const out = [];
  if (prev.etat !== cur.etat) out.push(cur.etat === "done" ? `Score final : ${cur.score}` : cur.etat === "live" ? "Coup d'envoi" : cur.etat === "off" ? `Match ${m.etatTxt}` : "Match reprogrammé");
  else if (prev.score !== cur.score && cur.score) out.push(`Score : ${cur.score}`);
  if (prev.horaire !== cur.horaire) out.push(`Nouvel horaire : ${longDate(cur.horaire)} à ${hourOf(cur.horaire)}`);
  if (!prev.compos && cur.compos) out.push("Compositions officielles");
  if (cur.evenements > prev.evenements) out.push("Nouveaux faits de jeu");
  if (!prev.stats && cur.stats) out.push("Statistiques du match");
  return out.join(", ") || "Données du match mises à jour";
}

// ---------- Fichiers ----------
function existing() {
  const map = new Map();
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith(".md"))) {
    const { data } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
    if (data.auto && data.match_id) map.set(String(data.match_id), { file: f, data });
  }
  return map;
}

function fileFor(m) {
  const base = m.sport === "Sport auto" ? `${m.h}-${m.type}` : `${m.h}-${m.a}`;
  return `${slugify(m.sport)}-${slugify(base)}-${parisDay(new Date(m.kickoff))}.md`.replace(/-+/g, "-");
}

export async function run() {
  if (CONF.actif === false) { console.log("Articles automatiques désactivés (content/auto-articles.json)."); return; }
  const today = parisDay();
  const [foot, others] = await Promise.all([
    footballFacts(addDays(today, -1), addDays(today, 2)).catch(e => { console.warn(`Football ignoré : ${e.message}`); return []; }),
    otherFacts([addDays(today, -1), today]),
  ]);
  const all = [...foot, ...others];
  const count = {};
  for (const m of all) count[m.sport] = (count[m.sport] || 0) + 1;
  console.log(`Matchs trouvés : ${Object.entries(count).map(([k, v]) => `${k} ${v}`).join(", ") || "aucun"}`);
  if (!process.env.SPORTMONKS_TOKEN) console.log("Pas de clé SPORTMONKS_TOKEN : football ignoré.");
  if (!process.env.APISPORTS_KEY) console.log("Pas de clé APISPORTS_KEY : autres sports ignorés.");
  const known = existing();
  const now = stamp();
  let written = 0, same = 0, skipped = 0, longs = 0;

  for (const m of all) {
    if (written >= (CONF.max_par_passage || 40)) { console.log("Maximum d'articles par passage atteint."); break; }
    const old = known.get(m.id);
    const { gid, lid, season, ...facts } = m;                                // identifiants techniques hors empreinte
    const empreinte = hash(m.sport === "Football" ? { ...facts, season } : facts);
    // Grande affiche récente déjà publiée en version courte : on la passe en version longue dès que la clé est là
    const upgrade = old && !old.data.long && process.env.ANTHROPIC_API_KEY && isBig(m, CONF, norm) && phase(m) === "resultat" && Date.now() - new Date(m.kickoff) < 3 * 864e5;
    if (old && old.data.empreinte === empreinte && !upgrade) { same++; continue; }   // rien de nouveau : on ne touche à rien

    if (m.sport === "Football" && m.etat !== "done") m.x = await footballExtras(m).catch(() => null);
    if (!worth(m, !!old)) { skipped++; console.log(`Pas assez de données : ${m.sport}, ${m.h} – ${m.a} (${m.etat})`); continue; }

    // Grande affiche : article long rédigé par Claude à partir des données (si la clé est là)
    let long = null;
    if (longs < (CONF.grandes_affiches?.max_par_passage ?? 8) && isBig(m, CONF, norm) && ["resultat", "avant", "compos"].includes(phase(m))) {
      if (m.sport === "Football" && !m.x) m.x = await footballExtras(m).catch(() => null);
      if (m.sport === "Basket" && m.gid) m.x = await basketExtras(m).catch(() => null);
      long = await writeLong(m, phase(m));
      if (long) longs++;
    }
    if (upgrade && old.data.empreinte === empreinte && !long) { same++; continue; }  // passage en version longue raté : on réessaiera
    const cur = track(m);
    const quoi = old && old.data.empreinte === empreinte && long ? "Analyse complète du match" : whatsNew(old?.data.suivi, cur, m);
    const historique = [...(old?.data.historique || []), { quand: now, quoi }];
    const data = {
      title: title(m), sport: m.sport,
      date: old?.data.date ? String(old.data.date) : now.slice(0, 10),
      updated: now, excerpt: excerpt(m), colors: COLORS[m.sport] || COLORS.Football,
      auto: true, match_id: m.id, competition: m.comp, kickoff: m.kickoff,
      // Pour l'image de une générée par le site (/api/og/article/<slug>)
      equipes: m.sport === "Sport auto" ? [m.h, m.a].filter(Boolean) : [m.h, m.a], score: m.score ? m.score.join("-") : "", etat: m.etat,
      ...(m.sport === "Sport auto" && m.classement?.[0] ? { vainqueur: m.classement[0][1] } : m.vainqueur ? { vainqueur: m.vainqueur } : {}),
      empreinte, suivi: cur, historique,
    };
    const file = old?.file || fileFor(m);
    if (long) data.long = true;
    const text = matter.stringify(body(m, historique, long), data);
    if (DRY) console.log(`\n=== ${file} ===\n${text}`);
    else fs.writeFileSync(path.join(DIR, file), text);
    console.log(`${old ? "Mis à jour" : "Créé"} : ${file} (${historique.at(-1).quoi})`);
    written++;
  }
  console.log(`\n${all.length} matchs lus, ${written} articles écrits (dont ${longs} longs), ${same} inchangés, ${skipped} sans assez de données.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  run().catch(e => { console.error(e); process.exit(1); });
}
