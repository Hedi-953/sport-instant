// Articles longs (6-7 min de lecture) pour les grandes affiches, rédigés par Claude
// à partir des données réelles du match, et de rien d'autre.
// Sans clé ANTHROPIC_API_KEY, rien ne se passe : l'article court habituel est publié.
import Anthropic from "@anthropic-ai/sdk";

const SYSTEM = `Tu es journaliste sportif pour Sport Instant, un site français de résultats et d'analyses.
Tu écris un article de fond en français sur un match, à partir d'un dossier de données au format JSON.

Règles absolues :
- N'utilise QUE les faits présents dans le dossier : noms, scores, minutes, statistiques, classement, face-à-face, lieu, chaînes TV.
- N'invente rien : aucune citation, aucune blessure, aucun transfert, aucun chiffre, aucun record, aucune anecdote qui ne soit pas dans le dossier. Pas de "selon nos informations".
- Si une donnée manque, n'en parle pas. Tu peux analyser et mettre en perspective ce que montrent les chiffres (rythme, domination, tournants, enjeux au classement), en restant prudent : "les chiffres suggèrent", "sur ce match".
- Rédige un texte original, vivant et précis, de 1 300 à 1 500 mots, découpé en 5 à 7 parties avec des intertitres Markdown "## ". Paragraphes courts.
- Ne mets ni titre principal, ni tableau, ni liste de compositions complète, ni liens, ni conclusion du type "en résumé". Le site ajoute lui-même la fiche du match et les tableaux sous ton texte.
- Pour un avant-match, ne donne aucun pronostic de score et aucun conseil de pari.
Réponds uniquement avec le texte de l'article en Markdown.`;

// Une grande affiche : compétition (et, si précisé, une des équipes) dans content/auto-articles.json
export function isBig(m, conf, norm) {
  const rules = conf.grandes_affiches?.regles || [];
  return rules.some(r => (!r.sport || r.sport === m.sport)
    && norm(m.comp).includes(norm(r.competition))
    && (!r.equipes?.length || r.equipes.some(e => norm(m.h).includes(norm(e)) || norm(m.a).includes(norm(e)))));
}

// Tous les nombres du texte doivent se retrouver dans le dossier (sinon, on soupçonne une invention)
function suspicious(text, dossier) {
  const known = new Set(JSON.stringify(dossier).match(/\d+(?:[.,]\d+)?/g) || []);
  const nums = (text.match(/\d+(?:[.,]\d+)?/g) || []).filter(n => Number(n.replace(",", ".")) > 10 && !known.has(n) && !known.has(n.replace(",", ".")));
  return [...new Set(nums)];
}

export async function writeLong(m, phaseName) {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic();
  const { x, src, ...facts } = m;
  const dossier = { type_article: phaseName === "resultat" ? "compte rendu et analyse du match terminé" : phaseName === "compos" ? "avant-match avec compositions officielles" : phaseName === "direct" ? "point sur le match en cours" : "avant-match", ...facts, contexte: x || undefined };
  try {
    const stream = client.beta.messages.stream({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "medium" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      messages: [{ role: "user", content: `Dossier du match :\n${JSON.stringify(dossier, null, 2)}` }],
    });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") { console.warn(`Article long refusé (${m.h} – ${m.a})`); return null; }
    const text = msg.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
    const words = text.split(/\s+/).length;
    const bad = suspicious(text, dossier);
    if (words < 900) { console.warn(`Article long trop court (${words} mots), version courte gardée`); return null; }
    if (bad.length > 2) { console.warn(`Article long écarté, chiffres absents des données : ${bad.join(", ")}`); return null; }
    console.log(`Article long : ${words} mots (${msg.usage.input_tokens} + ${msg.usage.output_tokens} jetons)`);
    return text;
  } catch (e) {
    console.warn(`Article long indisponible : ${e.message}`);
    return null;
  }
}
