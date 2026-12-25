import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { CatalogService, ProductDetail, PublicDeliveryZone } from './catalog.service';
import { LanguageService } from '../shared/language.service';
import { CartService } from '../cart/cart.service';
import { StoreBottomNavComponent } from '../shared/store-bottom-nav.component';
import { FavoritesService } from '../favorites/favorites.service';

const copy = {
  fr: { back: 'Retour au vestiaire', home: 'Accueil', loading: 'Chargement de la pièce…', error: 'Cette pièce est introuvable ou le serveur ne répond pas.', retry: 'Réessayer', available: 'Disponible', reserved: 'Réservée', sold: 'Vendue', size: 'Taille indiquée', measures: 'Mesures (cm)', material: 'Matière', condition: 'État', defects: 'Défauts', noDefects: 'Aucun défaut signalé', fit: 'La taille d’étiquette est indicative. Les mesures font foi.', worn: 'Tu veux voir la pièce portée ?', requestPhoto: 'Demander une photo portée sur WhatsApp', shippingFree: 'Livraison offerte dès 3 articles, ou dès 2 articles à partir de 300 DH.', delivery: 'Livraison', city: 'Ta ville', chooseCity: 'Choisir une ville', noZone: 'Aucune ville desservie n’est configurée pour le moment.', notServed: 'Cette ville n’est pas desservie.', fee: 'Frais de livraison', days: 'Délai estimé', add: 'Ajouter au panier', added: 'Pièce ajoutée au panier.', duplicate: 'Cette pièce est déjà dans ton panier.', cart: 'Voir le panier' },
  en: { back: 'Back to collection', home: 'Home', loading: 'Loading this piece…', error: 'This piece could not be found or the server is unavailable.', retry: 'Try again', available: 'Available', reserved: 'Reserved', sold: 'Sold', size: 'Label size', measures: 'Measurements (cm)', material: 'Material', condition: 'Condition', defects: 'Flaws', noDefects: 'No flaws reported', fit: 'Label size is indicative. Measurements are the best guide.', worn: 'Want to see how it looks worn?', requestPhoto: 'Request a worn photo on WhatsApp', shippingFree: 'Free delivery with 3 items, or from 2 items when you spend 300 DH.', delivery: 'Delivery', city: 'Your city', chooseCity: 'Choose a city', noZone: 'No served cities are configured yet.', notServed: 'This city is not served.', fee: 'Delivery fee', days: 'Estimated delivery', add: 'Add to cart', added: 'Piece added to cart.', duplicate: 'This piece is already in your cart.', cart: 'View cart' },
} as const;

@Component({
  selector: 'app-product-detail-page',
  imports: [IonContent, IonIcon, RouterLink, StoreBottomNavComponent],
  template: `
    <ion-content [fullscreen]="true"><main class="detail-shell">
      <header><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><div class="header-actions">@if (product(); as item) { <button class="favorite" type="button" (click)="toggleFavorite()" [attr.aria-label]="favorites.has(item.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'"><ion-icon [name]="favorites.has(item.id) ? 'heart' : 'heart-outline'" /></button> }<button class="lang" type="button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></div></header>
      <a class="back" routerLink="/catalogue">← {{ t.back }}</a>
      @if (loading()) { <p class="state" role="status">{{ t.loading }}</p> }
      @else if (!product()) { <div class="state"><p>{{ t.error }}</p><button type="button" (click)="load()">{{ t.retry }}</button></div> }
      @else { <article class="product">
        <section class="gallery"><button class="hero-image" type="button" (click)="viewerOpen.set(true)" [attr.aria-label]="language.locale() === 'fr' ? 'Agrandir la photo' : 'View photo full screen'">@if (activeImage()) { <img [src]="activeImage()" [alt]="product()!.title"> } @else { <span>YDC</span> }
          <span class="badge" [class.reserved]="product()!.status === 'RESERVED'" [class.sold]="product()!.status === 'SOLD'">{{ status(product()!.status) }}</span>
        </button>@if (product()!.images.length > 1) { <div class="thumbs">@for (image of product()!.images; track image; let index = $index) { <button type="button" [class.selected]="selectedImage() === index" (click)="selectedImage.set(index)"><img [src]="image" [alt]="product()!.title"></button> }</div> }</section>
        <section class="info"><p class="eyebrow">{{ product()!.brand }} · {{ product()!.category }}</p><h1>{{ product()!.title }}</h1><div class="price">{{ money(product()!.price) }} @if (product()!.previousPrice) { <del>{{ money(product()!.previousPrice!) }}</del> }</div>
          <p class="description">{{ product()!.description }}</p><p class="fit">{{ t.fit }}</p>
          @if (product()!.status === 'AVAILABLE') { <div class="cart-actions"><button type="button" (click)="addToCart()">{{ t.add }}</button><a routerLink="/cart">{{ t.cart }}</a><span role="status">{{ cartNotice() }}</span></div> }
          <section class="delivery"><h2>{{ t.delivery }}</h2><label>{{ t.city }}<select [value]="selectedCity()" (change)="chooseCity($event)"><option value="">{{ t.chooseCity }}</option>@for (zone of deliveryZones(); track zone.id) { <option [value]="zone.city">{{ zone.city }}</option> }</select></label>
            @if (selectedZone(); as zone) { <dl><div><dt>{{ t.fee }}</dt><dd>{{ money(zone.customerFee) }}</dd></div><div><dt>{{ t.days }}</dt><dd>{{ zone.daysMin }}–{{ zone.daysMax }} {{ language.locale() === 'fr' ? 'jours' : 'days' }}</dd></div></dl> }
            @else if (zonesLoaded() && selectedCity()) { <p class="delivery-empty">{{ deliveryZones().length === 0 ? t.noZone : t.notServed }}</p> }
            <p class="shipping-rule">{{ t.shippingFree }}</p>
          </section>
          <dl><div><dt>{{ t.size }}</dt><dd>{{ product()!.labelSize }}</dd></div><div><dt>{{ t.material }}</dt><dd>{{ product()!.material }}</dd></div><div><dt>{{ t.condition }}</dt><dd>{{ product()!.conditionRating }} / 5</dd></div><div><dt>{{ t.defects }}</dt><dd>{{ product()!.defectsText || t.noDefects }}</dd></div></dl>
          @if (measurements().length > 0) { <section class="measurements"><h2>{{ t.measures }}</h2><dl>@for (entry of measurements(); track entry[0]) { <div><dt>{{ entry[0] }}</dt><dd>{{ entry[1] }} cm</dd></div> }</dl></section> }
          <div class="worn"><p>{{ t.worn }}</p>@if (wornWhatsappUrl()) { <a [href]="wornWhatsappUrl()!" target="_blank" rel="noopener">{{ t.requestPhoto }}</a> }</div>
        </section>
      </article> }
    </main>@if (viewerOpen()) { @if (product(); as item) { <div class="viewer" role="dialog" aria-modal="true" [attr.aria-label]="item.title" (click)="viewerOpen.set(false)"><button type="button" class="viewer-close" (click)="$event.stopPropagation(); viewerOpen.set(false)" [attr.aria-label]="language.locale() === 'fr' ? 'Fermer' : 'Close'">×</button>@if (activeImage()) { <img [src]="activeImage()" [alt]="item.title"> }</div> } }<app-store-bottom-nav /></ion-content>
  `,
  styles: [`
    :host { --ink:#25152f; --pink:var(--ydc-pink); --line:var(--ydc-line); --muted:#776d7b; font-family:var(--ydc-body) }.detail-shell { width:min(100%,1180px);min-height:100%;margin:auto;padding:0 1.25rem 6rem }header { min-height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(37,21,47,.08) }.wordmark { color:var(--ink);text-decoration:none;font-weight:850;font-size:1.2rem;letter-spacing:-.06em }.wordmark span { color:var(--pink) }.header-actions{display:flex;align-items:center;gap:.6rem}.favorite{width:40px;height:40px;display:grid;place-items:center;border:1px solid var(--line);border-radius:50%;background:#fff;color:var(--pink);font-size:1.2rem}.lang { width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:white;color:var(--ink);font-weight:800 }.back { display:inline-block;margin:1.4rem 0;color:var(--muted);text-decoration:none;font-size:.9rem;font-weight:700 }
    .product { display:grid;grid-template-columns:minmax(0,1.1fr) minmax(320px,.9fr);gap:clamp(2rem,6vw,5rem);align-items:start }.hero-image { position:relative;width:100%;padding:0;aspect-ratio:4/4.6;display:grid;place-items:center;overflow:hidden;border:0;border-radius:1.4rem;background:#f6f1f5;color:#b9aab7;font:850 1.3rem var(--ydc-body);cursor:zoom-in }.hero-image img { width:100%;height:100%;object-fit:cover }.badge { position:absolute;left:1rem;top:1rem;padding:.45rem .75rem;border-radius:999px;background:#e4f5ed;color:#26754d;font-size:.75rem;font-weight:800 }.badge.reserved { background:#fff0d9;color:#986016 }.badge.sold { background:#eee9ef;color:#675b6d }.thumbs { display:flex;gap:.6rem;margin-top:.7rem;overflow:auto }.thumbs button { flex:0 0 68px;width:68px;height:78px;padding:0;overflow:hidden;border:2px solid transparent;border-radius:.7rem;background:#f6f1f5 }.thumbs button.selected { border-color:var(--pink) }.thumbs img { width:100%;height:100%;object-fit:cover }.viewer{position:fixed;z-index:50;inset:0;display:grid;place-items:center;padding:3rem 1rem;background:#170e1bee;cursor:zoom-out}.viewer img{max-width:100%;max-height:100%;object-fit:contain}.viewer-close{position:absolute;top:max(1rem,env(safe-area-inset-top));right:1rem;width:2.8rem;height:2.8rem;border:1px solid #ffffff55;border-radius:50%;background:#ffffff20;color:#fff;font-size:1.8rem}
    .info { padding:.5rem 0 }.eyebrow { margin:0 0 .6rem;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;font-size:.7rem;font-weight:800 }.info h1 { margin:0;color:var(--ink);font-size:clamp(2rem,5vw,3.1rem);line-height:1.03;letter-spacing:-.06em }.price { display:flex;align-items:center;gap:.8rem;margin:1rem 0;color:var(--pink);font-size:1.5rem;font-weight:850 }.price del { color:var(--muted);font-size:1rem;font-weight:500 }.description { color:var(--ink);line-height:1.65;white-space:pre-line }.fit,.worn { padding:.8rem 1rem;border-radius:.8rem;background:#fff4f7;color:#765367;font-size:.86rem;line-height:1.5 }.worn{display:grid;gap:.5rem}.worn p{margin:0}.worn a{color:#157347;font-weight:800}.shipping-rule{margin:.8rem 0 0;padding:.7rem;border-radius:.7rem;background:#fff4e9;color:#6a3a0c;font-size:.8rem;line-height:1.5}.cart-actions { display:flex;align-items:center;flex-wrap:wrap;gap:.8rem;margin:1rem 0 }.cart-actions button { border:0;border-radius:999px;padding:.85rem 1.2rem;background:var(--pink);color:white;font:inherit;font-weight:800 }.cart-actions a { color:var(--ink);font-weight:750 }.cart-actions span { flex-basis:100%;color:var(--muted);font-size:.85rem }.delivery { margin:1.1rem 0;padding:1rem;border:1px solid var(--line);border-radius:.9rem;background:#fff }.delivery h2 { margin:0 0 .7rem;color:var(--ink);font-size:1rem }.delivery label { display:grid;gap:.4rem;color:var(--muted);font-size:.78rem;font-weight:700 }.delivery select { padding:.75rem;border:1px solid var(--line);border-radius:.65rem;background:white;color:var(--ink);font:inherit }.delivery dl { margin:.8rem 0 0 }.delivery-empty { margin:.8rem 0 0;color:var(--muted);font-size:.85rem;line-height:1.5 }
    dl { margin:1.2rem 0;display:grid;gap:.7rem }dl>div { display:flex;justify-content:space-between;gap:1rem;padding-bottom:.65rem;border-bottom:1px solid var(--line) }dt { color:var(--muted);font-size:.86rem }dd { margin:0;color:var(--ink);font-size:.88rem;font-weight:750;text-align:right }.measurements h2 { margin:1.6rem 0 .5rem;color:var(--ink);font-size:1.05rem }.state { margin:2rem 0;padding:2rem;border:1px dashed var(--line);border-radius:1rem;color:var(--muted);text-align:center }.state button { border:0;border-radius:999px;padding:.7rem 1rem;background:var(--pink);color:white;font-weight:800 }
    @media (max-width:760px) { .product { grid-template-columns:1fr;gap:1.2rem }.hero-image { aspect-ratio:4/4.5 }.info { padding:0 }.info h1 { font-size:2.4rem } }
  `],
})
export class ProductDetailPage {
  readonly language = inject(LanguageService);
  private readonly catalog = inject(CatalogService);
  private readonly route = inject(ActivatedRoute);
  private readonly cart = inject(CartService);
  readonly favorites = inject(FavoritesService);
  readonly cartNotice = signal('');
  readonly product = signal<ProductDetail | null>(null);
  readonly loading = signal(true);
  readonly selectedImage = signal(0);
  readonly viewerOpen = signal(false);
  readonly deliveryZones = signal<PublicDeliveryZone[]>([]);
  readonly selectedCity = signal(localStorage.getItem('ydc.delivery-city') ?? '');
  readonly zonesLoaded = signal(false);
  get t() { return copy[this.language.locale()]; }
  activeImage() { const product = this.product(); return product?.images[this.selectedImage()] ?? product?.images[0] ?? null; }
  measurements() { return Object.entries(this.product()?.measurements ?? {}); }
  constructor() {
    this.load();
    this.catalog.deliveryZones().subscribe({
      next: (zones) => {
        this.deliveryZones.set(zones);
        this.zonesLoaded.set(true);
      },
      error: () => this.zonesLoaded.set(true),
    });
  }
  load(): void {
    this.loading.set(true); this.product.set(null);
    this.catalog.detail(Number(this.route.snapshot.paramMap.get('id'))).subscribe({
      next: (product) => { this.product.set(product); this.selectedImage.set(0); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
  money(value: number): string { return `${new Intl.NumberFormat(this.language.locale() === 'fr' ? 'fr-MA' : 'en-US', { maximumFractionDigits: 0 }).format(value)} DH`; }
  status(status: ProductDetail['status']): string { return status === 'AVAILABLE' ? this.t.available : status === 'RESERVED' ? this.t.reserved : this.t.sold; }
  selectedZone(): PublicDeliveryZone | undefined { return this.deliveryZones().find((zone) => zone.city.toLocaleLowerCase() === this.selectedCity().trim().toLocaleLowerCase()); }
  chooseCity(event: Event): void { const city = (event.target as HTMLSelectElement).value.trim(); this.selectedCity.set(city); if (city) localStorage.setItem('ydc.delivery-city', city); else localStorage.removeItem('ydc.delivery-city'); }
  wornWhatsappUrl(): string | null { const number = localStorage.getItem('ydc.shop-whatsapp')?.replace(/\D/g, ''); return number && this.product() ? `https://wa.me/${number}?text=${encodeURIComponent(`Bonjour, pouvez-vous m’envoyer une photo portée de ${this.product()!.title} ?`)}` : null; }
  addToCart(): void { this.cartNotice.set(this.cart.add(this.product()!.id) ? this.t.added : this.t.duplicate); }
  toggleFavorite(): void { this.favorites.toggle(this.product()!.id); }
}
