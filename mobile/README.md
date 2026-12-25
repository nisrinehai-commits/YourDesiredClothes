# Application mobile et interface cliente

Angular 21 + Ionic Angular 9, en composants standalone. L’application démarre en français et propose le basculement vers l’anglais. L’accueil, l’inscription, la connexion, le catalogue, les fiches, le panier, le checkout et la confirmation de commande sont implémentés. Les favoris restent en attente.

## Prérequis

- Node.js 24 LTS (Angular 21 accepte Node `^24.0.0`; le dépôt épingle 24.13.1)
- npm 11

## Commandes

Depuis ce dossier :

```powershell
npm ci
npm start
```

L’application est servie par Angular CLI sur `http://localhost:4200`. Le build de production s’exécute avec `npm run build`.

## État

- Accueil responsive fondé sur la charte dans `design/mockups/DESIGN.md`.
- L’accueil, le catalogue et la fiche chargent les pièces depuis l’API.
- La page d’accueil charge les pièces du dernier drop visible. La planification et sa visibilité suivent l’heure du Maroc.
- Le catalogue propose les filtres cumulables, le tri par nouveautés/prix, la pagination et le statut de chaque pièce.
- L’administration des articles est disponible aux comptes `ADMIN`; l’API vérifie le rôle même si la garde Angular est contournée.
- L’administration permet aussi de préparer, publier et déplanifier un drop.
- L’administration peut configurer les coûts Sendit, frais cliente et délais par ville; les fiches permettent de consulter et mémoriser sa ville.
- Le panier conserve les identifiants localement sans réserver les pièces. Le checkout exige une session, une ville active, une adresse et une acceptation explicite des CGV; à la confirmation, le panier est vidé et le numéro de commande s’affiche.
- Le checkout signale les pièces devenues indisponibles; le serveur verrouille les lignes de produit et valide le stock au moment de la commande.
- Le document `public/legal/cgv-v0.1.pdf` est la version fournie dans le dossier projet et reste à valider avant usage réel.
- L’envoi des photos vers Cloudinary requiert les variables serveur documentées dans `backend/README.md`.
- L’inscription envoie les coordonnées et consentements à Spring Boot via le proxy de développement (`/api` vers `localhost:8080`).
- Pour utiliser l’inscription, démarrer aussi PostgreSQL et l’API depuis le dépôt racine.
- Ionic est configuré en standalone. Capacitor sera ajouté avec la première livraison Android.
- La reprise de session renouvelle le jeton avant de laisser accéder au checkout.

