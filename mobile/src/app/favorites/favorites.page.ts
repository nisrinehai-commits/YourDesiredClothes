import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { catchError, forkJoin, of } from 'rxjs';
import { CatalogService, ProductDetail } from '../catalog/catalog.service';
import { FavoritesService } from './favorites.service';
import { LanguageService } from '../shared/language.service';
import { StoreBottomNavComponent } from '../shared/store-bottom-nav.component';

const copy = {
  fr: { title: 'Favoris', empty: 'Tu n’as pas encore enregistré de pièce.', explore: 'Découvrir le catalogue', available: 'Disponible', reserved: 'Réservée', sold: 'Vendue', remove: 'Retirer des favoris' },
  en: { title: 'Favorites', empty: 'You have not saved any pieces yet.', explore: 'Browse the collection', available: 'Available', reserved: 'Reserved', sold: 'Sold', remove: 'Remove from favorites' },
} as const;

@Component({
  selector: 'app-favorites-page', imports: [IonContent, IonIcon, RouterLink, StoreBottomNavComponent],
  template: `<ion-content [fullscreen]="true"><main><header><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><a class="bag" routerLink="/cart" [attr.aria-label]="language.locale() === 'fr' ? 'Panier' : 'Shopping bag'"><ion-icon name="bag-handle-outline" /></a></header><h1>{{ t.title }}</h1>
    @if (items().length === 0) { <section class="empty"><div class="heart"><ion-icon name="heart-outline" /></div><p>{{ t.empty }}</p><a routerLink="/catalogue">{{ t.explore }}</a></section> }
    @else { <section class="grid">@for (product of items(); track product.id) { <article><a class="visual" [routerLink]="['/products',product.id]">@if(product.primaryImageUrl){<img [src]="product.primaryImageUrl" [alt]="product.title">}@else{<span>YDC</span>}<b [class.reserved]="product.status==='RESERVED'" [class.sold]="product.status==='SOLD'">{{ status(product.status) }}</b></a><button class="remove" type="button" (click)="remove(product.id)" [attr.aria-label]="t.remove"><ion-icon name="heart" /></button><div class="copy"><small>{{ product.brand }} · {{ language.locale()==='fr'?'Taille':'Size' }} {{ product.labelSize }}</small><h2><a [routerLink]="['/products',product.id]">{{ product.title }}</a></h2><strong>{{ money(product.price) }}</strong></div></article> }</section> }</main><app-store-bottom-nav /></ion-content>`,
  styles: [`:host{font-family:var(--ydc-body);color:#25152f}main{max-width:760px;min-height:100%;margin:auto;padding:0 1rem 7rem}header{height:4.5rem;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #3b2a4508}.wordmark{color:#25152f;font:700 1.3rem var(--ydc-heading);text-decoration:none}.wordmark span{color:var(--ydc-pink)}.bag{width:2.7rem;height:2.7rem;display:grid;place-items:center;border-radius:50%;background:white;color:#25152f}.bag ion-icon{font-size:1.25rem}h1{margin:1.5rem 0 1rem;font:700 1.8rem var(--ydc-heading)}.empty{min-height:55vh;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#7a5c86;text-align:center}.heart{width:4rem;height:4rem;display:grid;place-items:center;border-radius:50%;background:#fbd3e0;color:var(--ydc-pink)}.heart ion-icon{font-size:1.7rem}.empty a{padding:.8rem 1rem;border-radius:999px;background:var(--ydc-pink);color:white;text-decoration:none;font-weight:700}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}.grid article{position:relative;overflow:hidden;border:1px solid #f5c7d7;border-radius:1.15rem;background:white}.visual{position:relative;display:grid;place-items:center;margin:.5rem;aspect-ratio:1/1.04;overflow:hidden;border-radius:1rem;background:#f6f1f5;color:#b9aab7}.visual img{width:100%;height:100%;object-fit:cover}.visual b{position:absolute;top:.5rem;left:.5rem;padding:.25rem .45rem;border-radius:999px;background:#1f7a4d;color:white;font-size:.55rem;text-transform:uppercase}.visual b.reserved{background:#f5ad18;color:#25152f}.visual b.sold{background:#8a8190}.remove{position:absolute;top:.7rem;right:.7rem;width:2.1rem;height:2.1rem;border:0;border-radius:50%;background:white;color:var(--ydc-pink)}.copy{padding:.25rem .65rem .8rem}.copy small{color:#594046}.copy h2{margin:.4rem 0;font:500 .9rem/1.3 var(--ydc-heading)}.copy h2 a{color:#25152f;text-decoration:none}.copy strong{color:var(--ydc-pink)}@media(min-width:700px){.grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}}`],
})
export class FavoritesPage {
  readonly language = inject(LanguageService); private readonly catalog = inject(CatalogService); readonly favorites = inject(FavoritesService); readonly items = signal<ProductDetail[]>([]);
  get t() { return copy[this.language.locale()]; }
  constructor() { this.load(); }
  load(): void { const ids = this.favorites.productIds(); if (!ids.length) { this.items.set([]); return; } forkJoin(ids.map((id) => this.catalog.detail(id).pipe(catchError(() => of(null))))) .subscribe((items) => this.items.set(items.filter((item): item is ProductDetail => item !== null))); }
  remove(id: number): void { this.favorites.remove(id); this.load(); }
  status(status: ProductDetail['status']): string { return status === 'AVAILABLE' ? this.t.available : status === 'RESERVED' ? this.t.reserved : this.t.sold; }
  money(value: number): string { return `${new Intl.NumberFormat(this.language.locale() === 'fr' ? 'fr-MA' : 'en-US', { maximumFractionDigits: 0 }).format(value)} DH`; }
}
