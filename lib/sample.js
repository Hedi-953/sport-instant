// Données d'exemple : scores, chaînes et cotes inventés.
// Elles sont remplacées par les vraies données quand une API est configurée (voir lib/data.js).
const ALL = c => ({ FR: c, BE: c, CH: c, CA: c, MA: c, DZ: c, TN: c });
const NONE = ["—"];

export const SAMPLE = [
  { id: "1", s: "Football", c: "Ligue 1, 16e journée", h: "Paris SG", a: "Marseille", sh: 2, sa: 1, st: "live", t: "67'",
    ev: [["12'", "But", "Dembélé (Paris SG)"], ["34'", "Carton jaune", "Højbjerg (Marseille)"], ["41'", "But", "Greenwood (Marseille), penalty"], ["58'", "But", "Barcola (Paris SG), passe de Vitinha"]],
    lu: { off: 1, h: ["Chevalier", "Hakimi", "Marquinhos", "Pacho", "N. Mendes", "Vitinha", "João Neves", "Zaïre-Emery", "Doué", "Dembélé", "Barcola"], a: ["Rulli", "Murillo", "Balerdi", "Aguerd", "Emerson", "Højbjerg", "O'Riley", "Greenwood", "Paixão", "Gomes", "Aubameyang"] },
    o: [[1.45, 4.6, 6.8], [1.42, 4.8, 7.2], [1.48, 4.5, 6.5], [1.44, 4.9, 6.9]],
    tv: { FR: ["Ligue 1+", "beIN Sports 1"], BE: ["DAZN"], CH: ["blue Sport"], CA: ["beIN Sports CA"], MA: ["beIN Sports MENA"], DZ: ["beIN Sports MENA"], TN: ["beIN Sports MENA"] } },
  { id: "2", s: "Football", c: "Premier League", h: "Arsenal", a: "Liverpool", st: "next", t: "21:00",
    lu: { off: 0, h: ["Raya", "White", "Saliba", "Gabriel", "Calafiori", "Ødegaard", "Rice", "Zubimendi", "Saka", "Gyökeres", "Martinelli"], a: ["Alisson", "Frimpong", "Van Dijk", "Konaté", "Kerkez", "Mac Allister", "Gravenberch", "Szoboszlai", "Salah", "Isak", "Wirtz"] },
    o: [[2.35, 3.45, 2.95], [2.42, 3.40, 2.88], [2.30, 3.55, 3.05], [2.38, 3.50, 2.90]],
    tv: { FR: ["Canal+ Foot"], BE: ["Play Sports"], CH: ["blue Sport"], CA: ["FuboTV Canada"], MA: ["beIN Sports MENA"], DZ: ["beIN Sports MENA"], TN: ["beIN Sports MENA"] } },
  { id: "3", s: "Football", c: "Liga", h: "Real Madrid", a: "Séville", sh: 3, sa: 0, st: "done", t: "Terminé",
    ev: [["9'", "But", "Mbappé (Real Madrid)"], ["52'", "But", "Vinícius Jr (Real Madrid)"], ["77'", "Carton rouge", "Badé (Séville)"], ["88'", "But", "Bellingham (Real Madrid)"]],
    tv: { FR: ["beIN Sports 2"], BE: ["DAZN"], CH: ["DAZN"], CA: ["TSN"], MA: ["beIN Sports MENA"], DZ: ["beIN Sports MENA"], TN: ["beIN Sports MENA"] } },
  { id: "4", s: "Basket", c: "NBA", h: "Boston Celtics", a: "San Antonio Spurs", sh: 112, sa: 118, st: "done", t: "Terminé",
    ev: [["Top", "31 pts", "V. Wembanyama (Spurs), 12 rebonds, 5 contres"], ["", "27 pts", "J. Tatum (Celtics)"], ["", "22 pts", "J. Brown (Celtics)"], ["", "19 pts", "D. Fox (Spurs), 9 passes"], ["4e QT", "Tournant", "Série de 14-2 des Spurs à 5 minutes de la fin"]],
    lu: { off: 1, h: ["D. White", "J. Brown", "J. Tatum", "S. Hauser", "N. Queta"], a: ["D. Fox", "S. Castle", "D. Vassell", "H. Barnes", "V. Wembanyama"] },
    tv: { FR: ["beIN Sports 3", "NBA League Pass"], BE: ["NBA League Pass"], CH: ["NBA League Pass"], CA: ["TSN", "RDS"], MA: ["NBA League Pass"], DZ: ["NBA League Pass"], TN: ["NBA League Pass"] } },
  { id: "5", s: "Rugby", c: "Champions Cup", h: "Toulouse", a: "Leinster", sh: 24, sa: 19, st: "done", t: "Terminé",
    ev: [["18'", "Essai", "Dupont (Toulouse)"], ["35'", "Essai", "Lowe (Leinster)"], ["62'", "Essai", "Ntamack (Toulouse), transformé"], ["Total", "Pied", "Ramos 9 pts (Toulouse), Byrne 9 pts (Leinster)"]],
    tv: { FR: ["*France 2", "beIN Sports 1"], BE: ["*RTBF Tipik"], CH: ["blue Sport"], CA: ["FloRugby"], MA: ["beIN Sports MENA"], DZ: ["beIN Sports MENA"], TN: ["beIN Sports MENA"] } },
  { id: "6", s: "Tennis", c: "Exhibition, Abou Dhabi", h: "C. Alcaraz", a: "J. Sinner", sh: 1, sa: 1, st: "live", t: "3e set",
    ev: [["Set 1", "6-4", "Alcaraz, 2 breaks"], ["Set 2", "3-6", "Sinner, 11 aces dans le set"], ["Set 3", "2-2", "En cours"]],
    o: [[1.90, null, 1.95], [1.85, null, 2.00], [1.95, null, 1.88], [1.88, null, 1.97]],
    tv: { FR: ["Eurosport 1"], BE: ["Eurosport 1"], CH: ["Eurosport 1"], CA: ["TSN"], MA: ["*Arryadia"], DZ: ["beIN Sports MENA"], TN: ["beIN Sports MENA"] } },
  { id: "7", s: "Football", c: "Botola Pro", h: "Raja Casablanca", a: "Wydad AC", st: "next", t: "19:00",
    o: [[2.10, 3.00, 3.60], [2.05, 3.10, 3.70], [2.15, 2.95, 3.50], [2.12, 3.05, 3.55]],
    tv: { ...ALL(NONE), MA: ["*Arryadia"] } },
  { id: "8", s: "MMA", c: "Gala MMA, Paris · poids moyens", h: "K. Diallo", a: "M. Petrov", st: "next", t: "22:30",
    o: [[1.70, null, 2.20], [1.65, null, 2.30], [1.75, null, 2.10], [1.72, null, 2.15]],
    tv: { ...ALL(["DAZN"]), FR: ["RMC Sport 1"], BE: ["RMC Sport 1"], CA: ["TVA Sports"] } },
  { id: "9", s: "Boxe", c: "Championnat d'Europe, mi-lourds", h: "Y. Benali", a: "T. Kovač", st: "done", t: "Terminé",
    ev: [["R3", "Au tapis", "Kovač compté sur un crochet gauche"], ["R7", "Coupure", "Benali touché à l'arcade"], ["R9", "KO", "Benali gagne par KO à 2:14"]],
    tv: { ...ALL(["DAZN"]), FR: ["*L'Équipe"] } },
  { id: "10", s: "Handball", c: "Liqui Moly Starligue", h: "PSG Handball", a: "Montpellier", sh: 21, sa: 22, st: "live", t: "48'",
    ev: [["14'", "Arrêt", "7 parades déjà pour le gardien montpelliérain"], ["30'", "Mi-temps", "13-12 pour Paris"], ["46'", "Exclusion", "2 minutes pour un arrière parisien"]],
    o: [[2.40, 7.5, 1.75], [2.35, 8.0, 1.78], [2.50, 7.0, 1.70], [2.45, 7.8, 1.72]],
    tv: { ...ALL(NONE), FR: ["beIN Sports 3"] } },
  { id: "11", s: "Volley", c: "Marmara SpikeLigue", h: "Tours", a: "Montpellier", sh: 3, sa: 1, st: "done", t: "Terminé",
    ev: [["Set 1", "25-21", "Tours"], ["Set 2", "23-25", "Montpellier"], ["Set 3", "25-19", "Tours"], ["Set 4", "25-22", "Tours, 21 pts pour son attaquant pointu"]],
    tv: { ...ALL(NONE), FR: ["Sport en France"] } },
  { id: "12", s: "Badminton", c: "BWF World Tour Finals", h: "C. Popov", a: "A. Antonsen", st: "next", t: "10:00",
    o: [[2.60, null, 1.48], [2.55, null, 1.50], [2.70, null, 1.45], [2.65, null, 1.47]],
    tv: { ...ALL(["BWF TV"]), FR: ["*Sport en France"] } },
  { id: "13", s: "Sport auto", race: 1, c: "Formule E, ePrix de Mexico", h: "ePrix de Mexico", a: "Vainqueur : P. Wehrlein", st: "done", t: "Terminé",
    ev: [["Qualif", "Pole", "A. Lotterer, 1:07.412"], ["Tour 12", "Attack mode", "Wehrlein passe en tête"], ["Tour 27", "Safety car", "Accident au virage 1"], ["Arrivée", "Victoire", "Wehrlein avec 1,8 s d'avance"]],
    grid: { off: 1, l: [["1", "P. Wehrlein", "Porsche", "45:12.5"], ["2", "N. Cassidy", "Jaguar", "+1.8 s"], ["3", "J.-É. Vergne", "DS Penske", "+4.3 s"], ["4", "A. Lotterer", "Andretti", "+6.0 s"], ["5", "S. Buemi", "Envision", "+9.7 s"]] },
    tv: { FR: ["Eurosport 2"], BE: ["*RTBF Tipik"], CH: ["*RTS 2"], CA: ["*RDS Info"], MA: ["*Arryadia"], DZ: ["*YouTube Formule E"], TN: ["*YouTube Formule E"] } },
  { id: "14", s: "Sport auto", race: 1, c: "Trophée Andros, course sur glace", h: "Andros, Val Thorens", a: "Départ à 18:00", st: "next", t: "18:00",
    grid: { off: 0, l: [["1", "Y. Muller", "Elite Pro"], ["2", "J. Andrieu", "Elite Pro"], ["3", "A. Prost", "Elite Pro"], ["4", "B. Bailly", "Elite Pro"]] },
    o: [[2.50, 3.20, 4.50, 6.00], [2.40, 3.40, 4.20, 6.50], [2.60, 3.10, 4.60, 5.80], [2.45, 3.30, 4.40, 6.20]], ol: ["Muller", "Andrieu", "Prost", "Bailly"],
    tv: { ...ALL(NONE), FR: ["*L'Équipe"] } },
];

export const RANK = [["Paris SG", 38], ["Marseille", 33], ["Monaco", 31], ["Lille", 29], ["Lyon", 27]];

// Classements d'exemple, utilisés pour les pages équipe et compétition tant qu'aucune API ne les fournit
export const COMP = {
  "Ligue 1": { s: "Football", t: [["Paris SG", 38], ["Marseille", 33], ["Monaco", 31], ["Lille", 29], ["Lyon", 27], ["Lens", 26], ["Nice", 24], ["Rennes", 22], ["Strasbourg", 21], ["Toulouse", 19]] },
  "Premier League": { s: "Football", t: [["Arsenal", 36], ["Liverpool", 34], ["Manchester City", 33], ["Chelsea", 30], ["Aston Villa", 28], ["Tottenham", 26], ["Newcastle", 25], ["Brighton", 23]] },
  "Liga": { s: "Football", t: [["Real Madrid", 37], ["Barcelone", 36], ["Atlético Madrid", 32], ["Villarreal", 28], ["Betis", 25], ["Séville", 19], ["Valence", 17], ["Getafe", 16]] },
  "Botola Pro": { s: "Football", t: [["Raja Casablanca", 30], ["Wydad AC", 28], ["AS FAR", 27], ["RS Berkane", 25], ["FUS Rabat", 21], ["Hassania Agadir", 18]] },
  "NBA": { s: "Basket", u: "V-D", t: [["Oklahoma City", "22-3"], ["Boston Celtics", "18-7"], ["San Antonio Spurs", "17-8"], ["Denver Nuggets", "16-9"], ["New York Knicks", "15-10"], ["LA Lakers", "13-12"]] },
  "Champions Cup": { s: "Rugby", t: [["Toulouse", 14], ["Leinster", 13], ["Bordeaux-Bègles", 10], ["Northampton", 9], ["Glasgow", 5]] },
  "Liqui Moly Starligue": { s: "Handball", t: [["PSG Handball", 26], ["Montpellier", 24], ["Nantes", 22], ["Chambéry", 17], ["Aix", 16], ["Toulouse HB", 14]] },
  "Marmara SpikeLigue": { s: "Volley", t: [["Tours", 30], ["Montpellier", 27], ["Chaumont", 25], ["Poitiers", 20], ["Cannes", 18]] },
};

// Petits générateurs stables (toujours le même résultat pour le même nom) pour les données d'exemple
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const rnd = (seed, n) => hash(seed) % n;
export const sampleForm = t => [0, 1, 2, 3, 4].map(i => "VVVNND"[rnd(t + i, 6)]);
