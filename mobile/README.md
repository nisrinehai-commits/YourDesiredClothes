# Application mobile et interface cliente

Angular 21 + Ionic Angular 9, en composants standalone. L’application démarre en français et propose le basculement vers l’anglais. Les routes d’accueil, catalogue, favoris, profil et panier sont en place; seules les routes d’accueil et d’attente sont actuellement implémentées.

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
- Données produit de démonstration locales; le catalogue sera relié à l’API lors de l’histoire correspondante.
- Ionic est configuré en standalone. Capacitor sera ajouté avec la première livraison Android.
- Aucune commande ou authentification réelle n’est implémentée dans ce squelette.

