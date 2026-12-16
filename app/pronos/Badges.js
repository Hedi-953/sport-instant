// Badges calculés à partir des pronos de l'utilisateur
export function computeBadges({ bets, top, inLeague }) {
  const done = [...bets].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))).filter(b => b.result);
  let run = 0, best = 0;
  for (const b of done) { run = b.result === 1 ? run + 1 : 0; best = Math.max(best, run); }
  return [
    ["🎯", "Premier prono", "Valider un prono", bets.length >= 1],
    ["🔥", "Série de 3", "3 pronos gagnés d'affilée", best >= 3],
    ["💎", "Gros coup", "Gagner à une cote de 3 ou plus", bets.some(b => b.result === 1 && Number(b.odd) >= 3)],
    ["🏆", "Top de la bande", "Être 1er d'un classement à plusieurs", top],
    ["📅", "Régulier", "10 pronos validés", bets.length >= 10],
    ["🤝", "Rassembleur", "Créer ou rejoindre une ligue", inLeague],
  ];
}

export default function Badges({ list }) {
  const got = list.filter(b => b[3]).length;
  return (
    <div className="tbl" style={{ marginTop: 20 }}>
      <h3>Mes badges <span className="note" style={{ fontSize: 14 }}>{got}/{list.length}</span></h3>
      <div className="bdgs">{list.map(([e, t, d, ok]) => <div key={t} className={`bdg ${ok ? "" : "lock"}`}><span className="e" aria-hidden="true">{e}</span><b>{t}</b>{d}</div>)}</div>
    </div>
  );
}
