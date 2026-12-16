// Transforme un nom en adresse lisible : « Paris SG » → « paris-sg »
export const slugify = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
