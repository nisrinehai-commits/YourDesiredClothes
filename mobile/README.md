# Application mobile et interface cliente

Angular 21 + Ionic Angular 9, en composants standalone. L’application démarre en français et propose le basculement vers l’anglais. L’accueil, l’inscription, la connexion, le catalogue et la fiche produit sont implémentés. Favoris et panier restent en attente de leurs histoires.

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
- L’accueil garde une sélection visuelle de démonstration; catalogue et fiche chargent les produits depuis l’API.
- Le catalogue propose les filtres cumulables, le tri par nouveautés/prix, la pagination et le statut de chaque pièce.
- L’administration des articles est disponible aux comptes `ADMIN`; l’API vérifie le rôle même si la garde Angular est contournée.
- L’envoi des photos vers Cloudinary requiert les variables serveur documentées dans `backend/README.md`.
- L’inscription envoie les coordonnées et consentements à Spring Boot via le proxy de développement (`/api` vers `localhost:8080`).
- Pour utiliser l’inscription, démarrer aussi PostgreSQL et l’API depuis le dépôt racine.
- Ionic est configuré en standalone. Capacitor sera ajouté avec la première livraison Android.
- La connexion et la persistance de session complèteront l’épopée Compte et accès.

