# YourDesiredClothes — diagrammes de conception v1

Base de travail : cahier des charges v1.1, backlog v1.1 et CGV v0.1. Les textes d’interface pourront être fournis en français et en anglais ; la langue ne change pas le modèle métier.

> **Rendus des deux diagrammes UML :** les fichiers PlantUML autonomes sont [cas-utilisation.puml](cas-utilisation.puml) et [sequence-commande-concurrence.puml](sequence-commande-concurrence.puml). Des versions SVG directement lisibles sont [cas-utilisation.svg](cas-utilisation.svg) et [sequence-commande-concurrence.svg](sequence-commande-concurrence.svg).

## 1. Architecture logique

Le cahier prévoit une app mobile Angular/Ionic empaquetée avec Capacitor, une API Spring Boot et PostgreSQL. Le même front peut être compilé pour le web, notamment pour l’administration.

```mermaid
flowchart LR
  subgraph Clients[Clients]
    Mobile[Application cliente Android / iOS\nAngular + Ionic + Capacitor]
    AdminWeb[Console admin web\nAngular]
  end
  API[API REST\nSpring Boot 3 / Java]
  DB[(PostgreSQL)]
  Cloudinary[Cloudinary\nPhotos produits]
  FCM[Firebase Cloud Messaging\nNotifications push]
  Email[Service e-mail\nLiens de réinitialisation]
  Delivery[DeliveryProvider\nSaisie manuelle v1.x / API Sendit phase 2]
  WhatsApp[WhatsApp\nConfirmation proposée après commande]
  Mobile -->|HTTPS / JSON / JWT| API
  AdminWeb -->|HTTPS / JSON / rôle ADMIN| API
  API --> DB
  API --> Cloudinary
  API --> FCM
  API --> Email
  API --> Delivery
  Mobile -. action volontaire cliente .-> WhatsApp
```

## 2. Cas d’utilisation

La version UML native est dans [cas-utilisation.puml](cas-utilisation.puml). Pour la consulter sans extension PlantUML, ouvrir le rendu [cas-utilisation.svg](cas-utilisation.svg). La visiteuse peut parcourir le catalogue, consulter une fiche et créer un compte. La validation d’une commande exige une cliente connectée. La cliente dispose aussi des favoris, offres, profil et commandes. L’administratrice gère le catalogue, les drops, les commandes et la boutique.

## 3. MCD — modèle conceptuel des données

```mermaid
erDiagram
  USER {
    uuid id PK
    string nom
    string email UK
    string telephone
    string mot_de_passe_hash
    enum role
    datetime date_creation
  }
  CONSENTEMENT {
    uuid id PK
    uuid user_id FK
    enum type
    string version
    boolean accepte
    datetime date_consentement
  }
  ADDRESS {
    uuid id PK
    uuid user_id FK
    string ville
    string adresse
    string complement
    boolean par_defaut
  }
  CATEGORY {
    uuid id PK
    string nom UK
    json mesures_requises
  }
  DROP {
    uuid id PK
    string titre
    enum statut
    datetime date_publication
    datetime date_creation
  }
  PRODUCT {
    uuid id PK
    uuid category_id FK
    uuid drop_id FK
    string titre
    string description
    string marque
    string taille_etiquette
    string couleur
    string matiere
    int etat_note
    string defauts_texte
    json mesures_cm
    decimal prix
    decimal ancien_prix
    decimal prix_plancher_admin
    enum statut
    int version
    datetime date_ajout
  }
  PRODUCT_IMAGE {
    uuid id PK
    uuid product_id FK
    string url
    enum type
    int ordre
  }
  FAVORITE {
    uuid user_id PK,FK
    uuid product_id PK,FK
    datetime date_creation
  }
  OFFER {
    uuid id PK
    uuid product_id FK
    uuid user_id FK
    decimal montant_propose
    decimal montant_contre_proposition
    enum statut
    datetime date_creation
    datetime date_expiration
  }
  DELIVERY_ZONE {
    uuid id PK
    string ville UK
    decimal tarif_reel_sendit
    decimal frais_cliente
    int delai_min_jours
    int delai_max_jours
    boolean actif
  }
  CUSTOMER_ORDER {
    uuid id PK
    uuid user_id FK
    string reference UK
    enum statut
    string motif
    decimal sous_total
    decimal frais_livraison_cliente
    decimal cout_livraison_reel
    boolean livraison_offerte
    decimal total
    string mode_paiement
    string ville_snapshot
    string adresse_snapshot
    string complement_snapshot
    string telephone_snapshot
    string numero_suivi
    boolean pieces_recuperees
    string cgv_version
    datetime cgv_acceptees_le
    datetime date_creation
  }
  ORDER_ITEM {
    uuid id PK
    uuid order_id FK
    uuid product_id FK
    uuid offer_id FK
    decimal prix_unitaire_effectif
  }
  SHOP_SETTING {
    string cle PK
    string valeur
  }
  DEVICE_TOKEN {
    uuid id PK
    uuid user_id FK
    string token UK
  }

  USER ||--o{ ADDRESS : enregistre
  USER ||--o{ CONSENTEMENT : donne
  USER ||--o{ CUSTOMER_ORDER : passe
  USER ||--o{ FAVORITE : ajoute
  PRODUCT ||--o{ FAVORITE : est_favori
  CATEGORY ||--o{ PRODUCT : classe
  DROP o|--o{ PRODUCT : contient
  PRODUCT ||--|{ PRODUCT_IMAGE : illustre
  PRODUCT ||--o{ OFFER : concerne
  USER ||--o{ OFFER : propose
  CUSTOMER_ORDER ||--|{ ORDER_ITEM : contient
  PRODUCT ||--o{ ORDER_ITEM : est_vendu_dans
  OFFER o|--o| ORDER_ITEM : prix_negocie
  USER ||--o{ DEVICE_TOKEN : inscrit
```

**Contraintes métier à implémenter avec le MCD :** un article est unique ; une ligne de commande correspond à un seul article. Un même produit ne peut avoir qu’une commande active à la fois. Le panier ne réserve rien. Une offre acceptée réserve aussi la pièce jusqu’à son expiration ou sa conversion en commande. Le prix plancher n’est jamais renvoyé aux réponses publiques. `PRODUCT.version` sert au verrou optimiste. La visibilité d’un drop planifié est calculée à la lecture, sans job de publication.

## 4. Diagramme de classes métier

```mermaid
classDiagram
  class User {
    +UUID id
    +String email
    +String telephone
    +Role role
    +register()
    +manageAddresses()
  }
  class Consentement {
    +UUID id
    +ConsentType type
    +String version
    +Boolean accepte
    +Instant dateConsentement
  }
  class Address {
    +UUID id
    +String ville
    +String adresse
    +Boolean parDefaut
  }
  class Category {
    +UUID id
    +String nom
    +List mesuresRequises
  }
  class Drop {
    +UUID id
    +String titre
    +DropStatus statut
    +Instant datePublication
    +isVisible(Instant now) Boolean
  }
  class Product {
    +UUID id
    +String titre
    +BigDecimal prix
    +BigDecimal prixPlancher
    +ProductStatus statut
    +Long version
    +isCommandable() Boolean
  }
  class ProductImage {
    +UUID id
    +String url
    +ImageType type
    +Integer ordre
  }
  class Favorite {
    +Instant dateCreation
  }
  class Offer {
    +UUID id
    +BigDecimal montantPropose
    +BigDecimal contreProposition
    +OfferStatus statut
    +Instant dateExpiration
    +accept()
    +counter()
    +expire()
  }
  class DeliveryZone {
    +UUID id
    +String ville
    +BigDecimal tarifReelSendit
    +BigDecimal fraisCliente
    +quote(cart, effectivePrices) DeliveryQuote
  }
  class Order {
    +UUID id
    +String reference
    +OrderStatus statut
    +String motif
    +BigDecimal sousTotal
    +BigDecimal fraisLivraisonCliente
    +BigDecimal coutLivraisonReel
    +Boolean livraisonOfferte
    +BigDecimal total
    +String cgvVersion
    +Instant cgvAccepteesLe
    +transitionTo(status, actor, motif)
    +markItemsRecovered()
  }
  class OrderItem {
    +UUID id
    +BigDecimal prixUnitaireEffectif
  }
  class ShopSetting {
    +String cle
    +String valeur
  }
  class DeviceToken {
    +UUID id
    +String token
  }
  class OrderService {
    +createOrder(request) Order
    +cancelPending(orderId, actor)
    +changeStatus(orderId, status, motif)
  }
  class DeliveryProvider {
    <<interface>>
    +createShipment(order)
    +getTracking(reference)
  }
  class ManualDeliveryProvider {
    +saveTracking(orderId, trackingNumber)
  }
  class SenditDeliveryProvider {
    +createShipment(order)
    +getTracking(reference)
  }

  User "1" --> "0..*" Address
  User "1" --> "0..*" Consentement
  User "1" --> "0..*" Order : compte requis
  User "1" --> "0..*" Offer
  User "1" --> "0..*" Favorite
  Category "1" --> "0..*" Product
  Drop "0..1" --> "0..*" Product
  Product "1" *-- "1..8" ProductImage
  Product "1" --> "0..*" Offer
  Product "1" --> "0..*" Favorite
  Order "1" *-- "1..*" OrderItem
  Product "1" --> "0..*" OrderItem
  Offer "0..1" --> "0..1" OrderItem : offer utilisee
  OrderService ..> Order
  OrderService ..> Product : reservation atomique
  DeliveryProvider <|.. ManualDeliveryProvider
  DeliveryProvider <|.. SenditDeliveryProvider
```

## 5. Séquence — commande concurrente d’une pièce unique

La source PlantUML autonome est [sequence-commande-concurrence.puml](sequence-commande-concurrence.puml). Son rendu [sequence-commande-concurrence.svg](sequence-commande-concurrence.svg) reste lisible même si Mermaid ou PlantUML ne sont pas pris en charge dans l’aperçu Markdown.

Une transaction crée la commande et réserve la pièce par mise à jour conditionnelle sur son statut et sa version. Une seule transaction réussit. L’autre est annulée en entier et l’API répond HTTP 409. La confirmation WhatsApp est proposée seulement après l’enregistrement.

## 6. États d’une commande

```mermaid
stateDiagram-v2
  [*] --> EN_ATTENTE: commande enregistrée / pièces réservées
  EN_ATTENTE --> CONFIRMEE: admin confirme
  EN_ATTENTE --> ANNULEE: cliente annule ou admin refuse / motif requis
  CONFIRMEE --> REMISE_AU_LIVREUR: admin remet le colis
  CONFIRMEE --> ANNULEE: admin annule / motif requis
  REMISE_AU_LIVREUR --> LIVREE: livraison effectuée / pièces VENDUES
  REMISE_AU_LIVREUR --> REFUSEE_RETOURNEE: refus ou cliente injoignable / motif requis
  LIVREE --> REFUSEE_RETOURNEE: rétractation ou non-conformité / motif requis
  ANNULEE --> [*]
  LIVREE --> [*]
  REFUSEE_RETOURNEE --> [*]
  note right of EN_ATTENTE
    Après le délai configurable (48 h par défaut),
    une alerte est envoyée à l’admin.
    Pas d’annulation automatique.
  end note
  note right of ANNULEE
    Les pièces redeviennent DISPONIBLES immédiatement.
  end note
  note right of REFUSEE_RETOURNEE
    Après refus / retour, les pièces restent réservées.
    Après rétractation / non-conformité, elles restent vendues.
    Dans les deux cas, la vendeuse les libère seulement
    après « pièces récupérées » en sa possession.
  end note
```

## Décisions de modélisation à reporter dans le CDC

1. **Commande avec compte requis (décision produit) :** US-05 et F-05 décrivent une commande invitée, mais cette option est de priorité C. Selon ta décision, elle est retirée : `Order.user_id` est obligatoire. Il faut modifier/supprimer US-05 et F-05 dans le backlog et le CDC. La cliente peut toujours choisir ou saisir une adresse enregistrée pendant le checkout.
2. **Consentements :** le modèle sépare le consentement CGV de commande (`cgv_version`, `cgv_acceptees_le`) du consentement inscription à la confidentialité et aux CGV (`Consentement`). Cela permet de conserver date et version pour chaque consentement tel que demandé par US-60.
3. **Réservation par offre acceptée :** la pièce unique peut être réservée à la suite d’une offre acceptée avant qu’une commande existe. Cette réservation temporaire doit être représentée par l’offre acceptée et sa date d’expiration.
4. **Seuil livraison offerte :** les diagrammes utilisent 300 DH, conformément au CDC et aux CGV. L’exemple à 320 DH dans US-22 du backlog doit être corrigé.
5. **Version linguistique :** français et anglais sont des traductions de la même interface ; les données métier et transitions restent communes.


