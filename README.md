# Tontine

Application de suivi de tontines en français, réalisée avec Vite, React, TypeScript,
Tailwind CSS et Supabase. Interface mobile inspirée des maquettes Stitch du dépôt.

## Fonctionnement

- Connexion par lien magique envoyé par email.
- Création d'un groupe avec une cotisation mensuelle en MRU, ou adhésion avec un code de six lettres.
- Suivi mensuel des cotisations synchronisé en temps réel. Un membre modifie sa propre cotisation ; l'administrateur peut modifier celles de tous les membres.
- Tirage aléatoire côté serveur, réservé à l'administrateur, avec animation plein écran.
- Le tirage est définitif et ferme les adhésions. Réessayer une requête conserve le même ordre.
- Une cotisation sans ligne enregistrée pour un mois est affichée « En attente ».

Cette app suit les cotisations, elle ne déplace pas d'argent.

## Organisation

- `src/pages/` : connexion, groupes, détail et tirage.
- `src/lib/` : client Supabase, session, types et abonnement Realtime.
- `supabase/migrations/` : schéma, politiques RLS et fonctions `create_group`, `join_group`, `run_draw`.
- `tests/` : parcours navigateur et tests d'isolation des données et des droits.

La configuration publique du client se trouve dans `.env`, exclu de Git ; les noms
des variables sont documentés dans `.env.example`. Aucune clé de service ne doit
être exposée dans une variable `VITE_*`.

## Développement et vérifications

Le script `dev` démarre Vite sur **http://localhost:5173** (port strict).
`build` vérifie TypeScript et produit `dist/` ; `lint` utilise Oxlint ; `test`
exécute Playwright. `test:database` utilise exclusivement une instance Supabase
locale, avec les variables `TONTINE_TEST_URL`, `TONTINE_TEST_ANON_KEY` et
`TONTINE_TEST_SERVICE_KEY`. Les utilisateurs et groupes de test sont supprimés
après vérification. Sans URL locale, ce test est ignoré.

La configuration Supabase locale autorise la redirection vers le serveur Vite.
La publication sur un projet hébergé nécessite une session CLI authentifiée et
la sélection du projet concerné.

Pour la démo locale, les liens magiques sont reçus dans la boîte de test
**http://localhost:54324**, et non dans une boîte email externe.
