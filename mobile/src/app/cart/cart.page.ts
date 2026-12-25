import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { catchError, forkJoin, of } from 'rxjs';
import { CatalogService, ProductDetail, PublicDeliveryZone } from '../catalog/catalog.service';
import { LanguageService } from '../shared/language.service';
import { CartService } from './cart.service';
import { StoreBottomNavComponent } from '../shared/store-bottom-nav.component';

interface CartRow { id: number; product: ProductDetail | null; }
const copy = {
  fr: { title: 'Ton panier', back: 'Continuer les achats', empty: 'Ton panier est vide.', unavailable: 'Cette pièce n’est plus disponible.', remove: 'Retirer', subtotal: 'Sous-total', fee: 'Livraison estimée', total: 'Total estimé', city: 'Ville de livraison', served: 'Ville desservie', unsupported: 'Ville non desservie', choose: 'Choisis une ville desservie pour voir le tarif.', free: 'Offerte', checkout: 'Passer à la commande', note: 'Les pièces ne sont réservées qu’à la confirmation de la commande.' },
  en: { title: 'Your cart', back: 'Continue shopping', empty: 'Your cart is empty.', unavailable: 'This piece is no longer available.', remove: 'Remove', subtotal: 'Subtotal', fee: 'Estimated delivery', total: 'Estimated total', city: 'Delivery city', served: 'Served city', unsupported: 'City not served', choose: 'Choose a served city to see the fee.', free: 'Free', checkout: 'Continue to checkout', note: 'Pieces are reserved only when the order is confirmed.' },
} as const;

@Component({
  selector: 'app-cart-page', imports: [IonContent, RouterLink, StoreBottomNavComponent],
  template: `<ion-content><main><header><a routerLink="/home">YourDesired<span>Clothes</span></a><button type="button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header><a routerLink="/catalogue">← {{ t.back }}</a><h1>{{ t.title }}</h1>
    @if (rows().length === 0) { <p class="empty">{{ t.empty }}</p> }
    @for (row of rows(); track row.id) { <article><div class="photo">@if (row.product?.primaryImageUrl) { <img [src]="row.product!.primaryImageUrl" [alt]="row.product!.title"> } @else { YDC }</div><div class="product"><h2>{{ row.product?.title ?? t.unavailable }}</h2>@if (row.product) { <p>{{ row.product.brand }} · {{ row.product.labelSize }}</p><strong>{{ money(row.product.price) }}</strong>@if (row.product.status !== 'AVAILABLE') { <p class="flag">{{ t.unavailable }}</p> } } @else { <p class="flag">{{ t.unavailable }}</p> }</div><button class="remove" type="button" (click)="remove(row.id)">{{ t.remove }}</button></article> }
    @if (rows().length > 0) { <section class="summary"><label>{{ t.city }}<input [value]="city()" (change)="setCity($event)" list="served-cities"><datalist id="served-cities">@for (zone of zones(); track zone.id) { <option [value]="zone.city">{{ zone.city }}</option> }</datalist></label>@if (zone()) { <p>{{ t.served }} · {{ zone()!.daysMin }}–{{ zone()!.daysMax }} {{ language.locale() === 'fr' ? 'jours' : 'days' }}</p> } @else if (city()) { <p>{{ t.unsupported }}</p> } @else { <p>{{ t.choose }}</p> }<dl><div><dt>{{ t.subtotal }}</dt><dd>{{ money(subtotal()) }}</dd></div><div><dt>{{ t.fee }}</dt><dd>{{ deliveryFee() === 0 ? t.free : money(deliveryFee()) }}</dd></div><div class="total"><dt>{{ t.total }}</dt><dd>{{ money(subtotal() + deliveryFee()) }}</dd></div></dl><p class="note">{{ t.note }}</p><a class="cta" [class.disabled]="!zone() || unavailable()" [routerLink]="zone() && !unavailable() ? '/checkout' : null">{{ t.checkout }}</a></section> }
  </main><app-store-bottom-nav /></ion-content>`,
  styles: [`main{max-width:850px;margin:auto;padding:1rem 1.25rem 6rem;color:#25152f;font-family:var(--ydc-body)}header{height:64px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--ydc-line);margin-bottom:1.2rem}header>a{font-weight:850;color:#25152f;text-decoration:none}header span{color:var(--ydc-pink)}button{cursor:pointer}h1{font-size:2.3rem;letter-spacing:-.05em}article{display:flex;align-items:center;gap:1rem;padding:1rem 0;border-bottom:1px solid var(--ydc-line)}.photo{width:90px;height:105px;display:grid;place-items:center;flex:none;background:#f6f1f5;border-radius:.7rem;color:#b9aab7}.photo img{width:100%;height:100%;object-fit:cover;border-radius:.7rem}.product{flex:1}.product h2{margin:.2rem 0;font-size:1.1rem}.product p{color:#776d7b;font-size:.88rem}.product .flag{color:#986016;font-weight:750}.remove{border:0;background:none;color:#a2385e;text-decoration:underline}.summary{max-width:470px;margin:1.5rem 0 0 auto;padding:1.2rem;border:1px solid var(--ydc-line);border-radius:1rem}.summary label{display:grid;gap:.4rem;font-weight:700;font-size:.85rem}.summary input{padding:.8rem;border:1px solid var(--ydc-line);border-radius:.6rem;font:inherit}.summary>p{font-size:.83rem;color:#776d7b}dl{display:grid;gap:.5rem;margin:1rem 0}dl div{display:flex;justify-content:space-between;padding:.5rem 0;border-bottom:1px solid var(--ydc-line)}.total{font-weight:850}.note{line-height:1.5}.cta{display:block;text-align:center;padding:.9rem;border-radius:999px;background:var(--ydc-pink);color:white;text-decoration:none;font-weight:800}.cta.disabled{opacity:.45;pointer-events:none}.empty{padding:2rem;background:#f8f4f7;border-radius:1rem;color:#776d7b}`],
})
export class CartPage {
  readonly language = inject(LanguageService); readonly cart = inject(CartService); private readonly catalog = inject(CatalogService);
  readonly rows = signal<CartRow[]>([]); readonly zones = signal<PublicDeliveryZone[]>([]);
  readonly city = signal(localStorage.getItem('ydc.delivery-city') ?? '');
  readonly unavailable = computed(() => this.rows().some((row) => row.product === null || row.product.status !== 'AVAILABLE'));
  readonly subtotal = computed(() => this.rows().reduce((sum, row) => sum + (row.product?.status === 'AVAILABLE' ? row.product.price : 0), 0));
  get t() { return copy[this.language.locale()]; }
  constructor() { this.load(); this.catalog.deliveryZones().subscribe({ next: (value) => this.zones.set(value), error: () => this.zones.set([]) }); }
  load(): void { const ids = this.cart.productIds(); if (!ids.length) { this.rows.set([]); return; } forkJoin(ids.map((id) => this.catalog.detail(id).pipe(catchError(() => of(null))))).subscribe((products) => this.rows.set(ids.map((id, index) => ({ id, product: products[index] })))); }
  remove(id: number): void { this.cart.remove(id); this.load(); }
  zone() { return this.zones().find((item) => item.city.toLocaleLowerCase() === this.city().trim().toLocaleLowerCase()); }
  deliveryFee(): number { const count = this.rows().filter((row) => row.product?.status === 'AVAILABLE').length; return count >= 3 || count >= 2 && this.subtotal() >= 300 ? 0 : this.zone()?.customerFee ?? 0; }
  setCity(event: Event): void { const value = (event.target as HTMLInputElement).value.trim(); this.city.set(value); if (value) localStorage.setItem('ydc.delivery-city', value); else localStorage.removeItem('ydc.delivery-city'); }
  money(value: number): string { return `${new Intl.NumberFormat(this.language.locale() === 'fr' ? 'fr-MA' : 'en-US', { maximumFractionDigits: 0 }).format(value)} DH`; }
}
