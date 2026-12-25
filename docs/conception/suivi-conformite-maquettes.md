# Suivi de conformité des maquettes

Cette liste suit les 55 dossiers d’écran (le dossier `assets` n’est pas un écran) de `design/mockups/`. « Partiel » signifie qu’une route ou une partie du parcours existe, mais que le rendu ou les actions ne correspondent pas encore à la maquette.

## Client

| Maquette | État après cette étape | Écart restant |
| --- | --- | --- |
| Accueil | Partiel | Structure éditoriale différente; compte à rebours/notification du prochain drop absents; carrousel et données de pièces vendues incomplets. |
| Catalogue | Partiel | Recherche, filtres, tris, cartes, favoris et navigation ajoutés; dimensions et détails visuels à comparer plus finement. |
| Catalogue sans résultat | Partiel | État vide présent, composition exacte à ajuster. |
| Filtres plein écran | Partiel | Panneau de filtre intégré au catalogue, pas encore une page plein écran identique. |
| Détail disponible | Partiel | Détail existant; galerie plein écran, zoom, partage et actions d’offre manquent. |
| Détail réservé | Partiel | Statut montré; mise en page de la maquette et demande de photo WhatsApp à intégrer. |
| Détail vendu | Partiel | Statut montré; mise en page de la maquette et galerie à intégrer. |
| Visionneuse photo plein écran | À faire | — |
| Panier vide (`cart_0`) | Partiel | Panier fonctionnel; états et composition à aligner. |
| Panier (`cart_2`) | Partiel | Même écran dynamique, vérifier badges et message de livraison gratuite. |
| Panier (`cart_3`) | Partiel | Même écran dynamique, vérifier le seuil et la composition. |
| Checkout | Partiel | Commande COD, ville, adresse et CGV existent; écran et résumé ne sont pas encore identiques. |
| Checkout, pièce déjà réservée | Partiel | HTTP 409 affiché; présentation de l’erreur à rapprocher de la maquette. |
| Choix de ville | Partiel | Ville saisie dans checkout; sélecteur dédié manquant. |
| Confirmation de commande | Partiel | Données réelles affichées; comparaison visuelle à terminer. |
| Détail de commande 1020 | Partiel | Route de confirmation réutilisée; écran historique/détail distinct manquant. |
| Détail de commande 1031 | Partiel | Route de confirmation réutilisée; écran historique/détail distinct manquant. |
| Détail de commande 1042, attente | Partiel | Route de confirmation réutilisée; états métier à construire. |
| Détail de commande 1042, annulation | À faire | Annulation client et boîte de dialogue manquantes. |
| Connexion | Partiel | Connexion et verrouillage serveur existent; comparaison de mise en page à terminer. |
| Connexion, trop de tentatives | Partiel | Verrouillage API existe; écran dédié et compte à rebours manquent. |
| Inscription | Partiel | Création du compte et consentements existent; liens de politique/CGV à compléter. |
| Mot de passe oublié | À faire | — |
| Nouveau mot de passe | À faire | — |
| Nouveau mot de passe, erreur | À faire | — |
| Profil | Partiel | Sections et API profil ajoutées; alertes push, suppression de compte et coordonnées WhatsApp configurées manquent. |
| Favoris | Partiel | Ajoutés en stockage local; comparaison visuelle et synchronisation du compte à faire. |
| Mes commandes | Partiel | Historique API ajouté; détails, statuts illustrés et mise en page à rapprocher. |
| Mes offres | À faire | Parcours d’offres absent. |
| Adresses enregistrées | Partiel | Une adresse locale peut être enregistrée et préremplir checkout; gestion de plusieurs adresses à faire. |
| Supprimer mon compte | À faire | Endpoint et confirmation sécurisée absents. |
| CGV | Partiel | PDF lié; écran de lecture dans l’application et validation juridique à faire. |
| Demande d’offre | À faire | — |
| Contre-offre | À faire | — |
| Comment mesurer | À faire | — |
| Mesurer le bas | À faire | — |
| Erreur de connexion | Partiel | Les erreurs sont signalées; écran illustré dédié absent. |

## Administration

| Maquette | État après cette étape | Écart restant |
| --- | --- | --- |
| Tableau de bord | À faire | — |
| Pièces | Partiel | Recherche, filtres d’état et barre admin ajoutés; actions « à récupérer » et rendu exact à faire. |
| Ajouter une pièce | Partiel | Formulaire d’ajout existe; sections, mesure guidée et rendu à aligner. |
| Drops | Partiel | CRUD et barre admin existent; rendu exact à aligner. |
| Nouveau drop | Partiel | Formulaire existe; rendu exact à aligner. |
| Commandes | Partiel | Onglet admin présent; liste/filtre non implémentés. |
| Détail commande 1020 | À faire | — |
| Détail commande 1031 | À faire | — |
| Détail 1031, récupération | À faire | — |
| Détail 1031, récupérée | À faire | — |
| Détail 1031, refus/retour | À faire | — |
| Détail commande 1041 | À faire | — |
| Détail commande 1042 | À faire | — |
| Offres admin | Partiel | Onglet présent, flux de négociation absent. |
| Plus | Partiel | Barre admin et liens vers outils existants; préférences, catégories et réglages manquent. |
| Villes et tarifs | Partiel | CRUD API présent; rendu et données de départ à aligner. |
| Catégories et mesures | À faire | — |
| Paramètres boutique | À faire | — |

## Dépendances fonctionnelles

- Les maquettes comprennent des fonctions absentes du backlog/API courant : offres, transitions complètes de commande, mot de passe oublié, suppression de compte, push, visionneuse et photos WhatsApp.
- Le numéro WhatsApp de la boutique n’est pas fourni. La ligne de contact garde l’apparence prévue et ne redirige pas vers un faux numéro; une valeur `ydc.shop-whatsapp` dans `localStorage` active le lien.
- Le document CGV fourni est un brouillon avec validation juridique attendue; son contenu ne doit pas être présenté comme validé.
- Les captures d’écran de maquette contiennent du contenu de démonstration. Les écrans codés doivent garder les données réelles de l’API et adapter les exemples à leur disponibilité.
