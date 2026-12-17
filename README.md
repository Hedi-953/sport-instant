# Sport Instant

Site de résultats sportifs : matchs du jour, chaînes TV par pays, temps forts, compositions,
comparateur de cotes, pronos gratuits entre amis et emplacements publicitaires.

Sans aucune configuration, le site tourne avec des **données d'exemple**. Chaque service
(scores réels, comptes, pubs) s'active en ajoutant sa clé, sans toucher au code.

## 1. Mettre le site en ligne (gratuit pour commencer)

> **Mode privé.** Par défaut, le site est fermé au public. Avant de cliquer sur « Deploy »,
> ouvre « Environment Variables » et ajoute `SITE_PASSWORD` avec le mot de passe de ton choix.
> Le navigateur le demandera (l'identifiant n'a pas d'importance). Le jour de l'ouverture,
> ajoute `SITE_PUBLIC` = `true` et clique sur « Redeploy ».

1. Crée un compte sur **github.com**, puis un dépôt privé nommé `sport-instant`.
   Sur la page du dépôt : « uploading an existing file », puis glisse tout le contenu de ce dossier.
2. Crée un compte sur **vercel.com** en te connectant avec GitHub.
   « Add New » > « Project » > choisis `sport-instant` > « Deploy ».
   Au bout de 2 minutes, le site est en ligne sur une adresse en `.vercel.app`.
3. Achète ton nom de domaine (OVH, Gandi…), puis dans Vercel :
   « Settings » > « Domains » > ajoute ton domaine et suis les instructions.

Pour changer un réglage plus tard : Vercel > ton projet > « Settings » > « Environment Variables »,
ajoute la variable (les noms sont dans `.env.example`), puis « Redeploy ».

## 2. Activer les comptes et les pronos entre amis (Supabase, gratuit)

1. Crée un projet sur **supabase.com**.
2. « SQL Editor » > « New query » > colle tout le fichier `supabase/schema.sql` > « Run ».
3. « Authentication » > « URL Configuration » : mets l'adresse de ton site dans « Site URL » (ex. `https://sport-instant.vercel.app`)
   et ajoute `https://sport-instant.vercel.app/**` dans « Redirect URLs ».
   Facultatif, pour le bouton « Continuer avec Google » : « Authentication » > « Sign In / Providers » > Google (il faut un identifiant OAuth créé dans Google Cloud ; Supabase explique la marche à suivre sur cette page).
4. « Project Settings » > « API » : copie dans Vercel
   - `NEXT_PUBLIC_SUPABASE_URL` (Project URL)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clé anon public)
   - `SUPABASE_SERVICE_ROLE_KEY` (clé service_role, **secrète**)
5. Dans Vercel : « Redeploy ». Le menu « Mon compte » permet ensuite de se connecter, choisir son pays, retrouver ses favoris sur tous ses appareils et supprimer son compte.

Pour distribuer les points d'un match terminé, dans « SQL Editor » :
`select settle_match('1', 0);` (identifiant du match, puis 0 = victoire du 1er, 1 = nul, 2 = victoire du 2e).
On pourra l'automatiser quand les vraies données seront branchées.

## 3. Brancher les vrais résultats de football (Sportmonks)

1. Crée un compte sur **sportmonks.com** (essai gratuit), récupère ta clé d'API.
2. Ajoute `SPORTMONKS_TOKEN` dans Vercel.

Le football passe alors en données réelles (scores, buteurs, compositions officielles, chaînes TV).
Pour les autres sports (basket, rugby, handball, volley, MMA, Formule 1) :
crée un compte sur **api-sports.io** (dashboard.api-football.com), copie ta clé et ajoute
`APISPORTS_KEY` dans Vercel. Une seule clé sert pour tous les sports de ton abonnement.
Avec le plan gratuit (environ 100 requêtes par jour et par sport), le site se met à jour toutes
les 15 minutes. Avec un plan payant, mets `APISPORTS_REFRESH` = `60` pour une mise à jour par minute.
Un sport sans source réelle garde ses données d'exemple.
Les cotes réelles passent par l'endpoint « odds » de Sportmonks ou par The Odds API.

## 4. Activer les pubs (Google AdSense)

1. Le site doit être en ligne sur ton domaine, avec des articles originaux et les pages légales.
2. Demande ton compte sur **adsense.google.com**.
3. Une fois accepté :
   - `NEXT_PUBLIC_ADSENSE_CLIENT` = ton identifiant `ca-pub-…`
   - crée 5 « blocs d'annonces » dans AdSense et mets leurs numéros dans
     `NEXT_PUBLIC_AD_SLOT_TOP`, `_SIDE`, `_SIDE2`, `_FEED`, `_ANCHOR`
   - remplace `pub-0000000000000000` dans `public/ads.txt` par ton identifiant.

Les cadres gris deviennent alors de vraies pubs.

## 5. Affiliation paris sportifs

Dans Vercel :
- `NEXT_PUBLIC_BOOKMAKERS` : les noms de tes opérateurs partenaires, séparés par des virgules
- `NEXT_PUBLIC_BOOKMAKER_LINKS` : tes liens d'affiliation, dans le même ordre

Uniquement des opérateurs agréés ANJ pour la France. Remplace aussi le message de prévention
dans `lib/config.js` par la formule officielle exacte.

## 6. Écrire un article

Ajoute un fichier dans `content/articles/`, par exemple `mon-article.md` :

```
---
title: "Mon titre"
sport: Football
date: 2026-12-16
excerpt: "Une phrase de résumé."
---
Le texte de l'article. Une ligne qui commence par ## devient un intertitre.
```

## 7. Articles automatiques (un par match)

Toutes les 12 h (vers 6 h et 18 h, heure de Paris), GitHub lance `scripts/auto-articles.mjs` :

1. il lit les vrais matchs d'hier, d'aujourd'hui et des 2 prochains jours (Sportmonks pour le foot, API-Sports pour les autres sports) ;
2. pour chaque match, il crée ou met à jour un article : avant-match (classement, face-à-face, chaînes TV),
   compositions officielles, résultat avec buteurs, cartons et statistiques, report ou annulation ;
3. si les données d'un match n'ont pas changé depuis le dernier passage, l'article ne bouge pas ;
4. s'il y a eu des changements, il les publie sur `main` et Vercel remet le site en ligne tout seul.

Règles : uniquement des faits venant des données, rien de copié ; un match sans assez de données n'a pas d'article
(pas d'avant-match pour les sports autres que le foot, par exemple). Chaque article affiche sa date de publication,
sa date de mise à jour et l'historique de ses mises à jour.

**Mise en route** : dans GitHub, « Settings » > « Secrets and variables » > « Actions » > « New repository secret »,
ajoute `SPORTMONKS_TOKEN` et `APISPORTS_KEY` (les mêmes valeurs que dans Vercel).

**Réglages** : `content/auto-articles.json` (sports et compétitions couverts, nombre maximum d'articles par passage,
`"actif": false` pour tout couper).

**Articles longs (6-7 min) pour les grandes affiches** : ajoute aussi le secret `ANTHROPIC_API_KEY`
(clé créée sur console.anthropic.com). Claude rédige alors environ 1 400 mots à partir des seules données du match
pour les compétitions et équipes listées dans `grandes_affiches` (maximum 8 par passage, environ 0,15 € l'article).
Un texte contenant des chiffres absents des données est écarté automatiquement. Sans la clé, les articles restent courts.

**Images** : chaque article a une image de une générée par le site (`/api/og/article/<slug>`), sans photo extérieure.

**Arrêter** : onglet « Actions » du dépôt > « Articles automatiques » > bouton « ... » > « Disable workflow ».
« Enable workflow » pour reprendre. « Run workflow » lance un passage tout de suite.

## À faire avant l'ouverture au public

- Mentions légales, politique de confidentialité, bannière cookies (obligatoire pour les pubs en Europe)
- Remplacer les données et articles d'exemple
- Formule officielle de prévention ANJ à côté des cotes

## Pour un développeur

Next.js 15 (App Router). `npm install`, puis `npm run dev` et ouvre http://localhost:3000.

## Nouveautés (décembre 2026)

- **Scores en direct** : la page d'accueil se met à jour toute seule toutes les 30 s pendant les matchs (et la page d'un match en cours aussi).
- **Favoris** : étoile à côté de chaque équipe, et sports suivis dans « Mes favoris ». Enregistrés sur l'appareil du visiteur.
- **Recherche** : barre en haut de toutes les pages (équipes, joueurs, compétitions).
- **Pages équipe et compétition** : `/equipe/...` et `/competition/...` (classement, calendrier, derniers résultats). Données réelles pour le football si Sportmonks est branché, exemples sinon.
- **Fiche de match** : statistiques, forme récente, face-à-face.
- **Appli installable** : barre d'onglets sur téléphone, bouton « Installer l'appli ».
- **Ligues privées et badges** dans « Pronos entre amis » (tables incluses dans `supabase/schema.sql`).

## Cotes en direct et redirection vers les opérateurs

- Les cotes s'affichent sous chaque match (meilleure cote 1 / N / 2) et en détail sur la fiche du match, avec un bouton « Parier » par opérateur.
- Elles se mettent à jour toutes seules : 30 s pendant un match, 2 min avant. Une flèche ↑ (verte) ou ↓ (rouge) montre ce qui vient de bouger.
- **Vraies cotes** : crée un compte sur https://the-odds-api.com, puis ajoute dans Vercel `ODDS_API_KEY` (et éventuellement `ODDS_REFRESH`, `ODDS_SPORTS`). Région « fr » = opérateurs agréés par l'ANJ.
  Le plan gratuit (500 crédits par mois) suffit pour tester avec une mise à jour toutes les 10 min ; pour du vrai direct (30 à 60 s), il faut un plan payant.
- **Liens d'affiliation** : variable `BOOKMAKER_LINKS` dans Vercel, par ex. `winamax_fr=https://...,betclic_fr=https://...`. Tous les clics passent par `/go/...`, ce qui permet de changer un lien sans toucher au code. Sans lien d'affiliation, le bouton envoie sur le site officiel de l'opérateur (sans commission).

## Nouveautés (comptes, alertes, Premium…)

- **Base de données** : après `supabase/schema.sql`, lance aussi `supabase/v2.sql` (Premium, newsletter, pronos de la communauté). Il peut être relancé sans risque.
- **Alertes** (Mes favoris > Activer les alertes) : but, compos officielles et coup d'envoi des équipes et sports favoris. Elles marchent quand le site est ouvert ; les vraies notifications « push » (site fermé) demanderont un service d'envoi.
- **Classements** : `/competitions` liste toutes les compétitions ; `/sitemap.xml` aide Google à les trouver.
- **Newsletter du week-end** : inscription (table `newsletter`) et aperçu sur `/newsletter`. L'envoi automatique du vendredi se branchera avec Brevo ou Resend.
- **Avant-match** : `/avant-match/<id>`, page à partager avec une image générée automatiquement (`/api/og/<id>`).
- **Pronos de la communauté** : pourcentage par issue, calculé sur les pronos gratuits.
- **Premium** : `/premium`. En mode privé, l'activation est gratuite (paiement fictif) pour tester ; une fois le site public, la route refuse tant qu'un vrai paiement (Stripe) n'est pas branché. Premium masque toutes les publicités.
- **Âge et pseudos** (`supabase/v3.sql`, à lancer après `v2.sql`) : date de naissance demandée à l'inscription ; pronos et ligues à partir de 15 ans, cotes à partir de 18 ans (vérifié aussi par la base) ; pseudos uniques (Hedi = HEDI), 3 à 20 caractères parmi lettres, chiffres et # - _, avec des propositions à partir du prénom.
