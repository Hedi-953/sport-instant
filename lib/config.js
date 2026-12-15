export const PAYS = { FR: "France", BE: "Belgique", CH: "Suisse", CA: "Canada", MA: "Maroc", DZ: "Algérie", TN: "Tunisie" };

// Pays où le comparateur de cotes réelles est affiché (paris en ligne privés autorisés)
export const PARIS = { FR: 1, BE: 1, CH: 1, CA: 1 };

// Sports où l'on affiche des compositions d'équipe
export const TEAM = { Football: 1, Basket: 1, Rugby: 1, Handball: 1, Volley: 1 };

export const BK = (process.env.NEXT_PUBLIC_BOOKMAKERS || "Opérateur A,Opérateur B,Opérateur C,Opérateur D").split(",").map(s => s.trim());
export const BK_LINKS = (process.env.NEXT_PUBLIC_BOOKMAKER_LINKS || "#,#,#,#").split(",").map(s => s.trim());

// Message de prévention : remplace-le par la formule officielle ANJ exacte avant la mise en ligne.
export const RG = "18+ · Jouer comporte des risques : endettement, dépendance… Appelez le 09 74 75 13 13 (appel non surtaxé).";

export const START_POINTS = 1000;
