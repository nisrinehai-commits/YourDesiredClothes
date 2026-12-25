import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { CatalogService, ProductAdmin } from '../catalog/catalog.service';
import { LanguageService } from '../shared/language.service';
import { AdminBottomNavComponent } from './admin-bottom-nav.component';

const copy = {
  fr: { title: 'Gestion des pièces', add: 'Ajouter une pièce', back: 'Accueil', loading: 'Chargement…', empty: 'Aucune pièce enregistrée pour le moment.', error: 'Impossible de charger les pièces.', retry: 'Réessayer', draft: 'Brouillon', available: 'Disponible', reserved: 'Réservée', sold: 'Vendue', archived: 'Archivée', edit: 'Modifier', price: 'Prix plancher privé' },
  en: { title: 'Manage pieces', add: 'Add a piece', back: 'Home', loading: 'Loading…', empty: 'No pieces have been added yet.', error: 'Could not load the pieces.', retry: 'Try again', draft: 'Draft', available: 'Available', reserved: 'Reserved', sold: 'Sold', archived: 'Archived', edit: 'Edit', price: 'Private floor price' },
} as const;

@Component({
  selector: 'app-admin-products-page',
  imports: [IonContent, RouterLink, AdminBottomNavComponent],
  template: `
    <ion-content [fullscreen]="true"><main class="admin-shell"><header><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><button class="lang" type="button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header>
      <div class="page-heading"><div><p class="eyebrow">Administration</p><h1>{{ t.title }}</h1><a routerLink="/admin/drops">{{ language.locale() === 'fr' ? 'Gérer les drops' : 'Manage drops' }}</a></div><a class="add" routerLink="/admin/products/new">+ {{ t.add }}</a></div>
      <label class="search"><span>⌕</span><input type="search" [placeholder]="language.locale() === 'fr' ? 'Rechercher une pièce ou une marque' : 'Search by title or brand'" (input)="query.set($any($event.target).value)"></label><div class="filters">@for (filter of filters; track filter.value) { <button type="button" [class.selected]="statusFilter() === filter.value" (click)="statusFilter.set(filter.value)">{{ language.locale() === 'fr' ? filter.fr : filter.en }}</button> }</div>
      @if (loading()) { <p class="state">{{ t.loading }}</p> } @else if (error()) { <div class="state"><p>{{ t.error }}</p><button type="button" (click)="load()">{{ t.retry }}</button></div> } @else if (filteredProducts().length === 0) { <p class="state">{{ products().length === 0 ? t.empty : (language.locale() === 'fr' ? 'Aucune pièce ne correspond.' : 'No pieces match your search.') }}</p> } @else { <section class="product-list">@for (product of filteredProducts(); track product.id) {
        <article class="product"><div class="thumb">@if (product.images[0]) { <img [src]="product.images[0].url" [alt]="product.title"> } @else { <span>YDC</span> }</div><div class="product-info"><span class="brand">{{ product.brand }} · {{ product.labelSize }}</span><h2>{{ product.title }}</h2><div class="meta"><span class="badge" [class.available]="product.status === 'AVAILABLE'">{{ status(product.status) }}</span><span>{{ money(product.price) }}</span><small>{{ t.price }}: {{ money(product.priceFloor) }}</small></div></div><a class="edit" [routerLink]="['/admin/products', product.id]">{{ t.edit }}</a></article>
      }</section> }
    </main><app-admin-bottom-nav /></ion-content>
  `,
  styles: [`
    :host { --ink:#25152f;--pink:var(--ydc-pink);--line:var(--ydc-line);--muted:#776d7b;font-family:var(--ydc-body) }.admin-shell { width:min(100%,980px);min-height:100%;margin:auto;padding:0 1.25rem 3rem }header { min-height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(37,21,47,.08) }.wordmark { color:var(--ink);text-decoration:none;font-weight:850;font-size:1.2rem;letter-spacing:-.06em }.wordmark span { color:var(--pink) }.lang { width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:white;color:var(--ink);font-weight:800 }.page-heading { display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:2.2rem 0 1.3rem }.eyebrow { margin:0 0 .4rem;color:var(--muted);text-transform:uppercase;letter-spacing:.13em;font-size:.7rem;font-weight:800 }h1 { margin:0;color:var(--ink);font-size:clamp(2rem,5vw,3rem);letter-spacing:-.06em }.add,.edit { display:inline-block;padding:.75rem 1rem;border-radius:999px;background:var(--pink);color:white;text-decoration:none;font-size:.85rem;font-weight:800 }.product-list { display:grid;gap:.75rem }.product { display:flex;align-items:center;gap:1rem;padding:.8rem;border:1px solid var(--line);border-radius:1rem;background:white }.thumb { flex:0 0 74px;width:74px;height:84px;overflow:hidden;display:grid;place-items:center;border-radius:.65rem;background:#f6f1f5;color:#b9aab7;font-weight:800 }.thumb img { width:100%;height:100%;object-fit:cover }.product-info { flex:1;min-width:0 }.brand { color:var(--muted);font-size:.72rem;font-weight:700 }h2 { margin:.2rem 0 .5rem;color:var(--ink);font-size:1rem }.meta { display:flex;align-items:center;flex-wrap:wrap;gap:.6rem;color:var(--ink);font-size:.82rem;font-weight:700 }.meta small { color:var(--muted);font-weight:500 }.badge { padding:.3rem .55rem;border-radius:999px;background:#eee9ef;color:#675b6d;font-size:.7rem }.badge.available { background:#e4f5ed;color:#26754d }.state { margin:2rem 0;padding:2rem;border:1px dashed var(--line);border-radius:1rem;color:var(--muted);text-align:center }.state button { border:0;border-radius:999px;padding:.7rem 1rem;background:var(--pink);color:white;font-weight:800 }.edit { background:#f3edf2;color:var(--ink) }
    .search{height:2.8rem;margin:.2rem 0 .75rem;padding:0 .9rem;display:flex;align-items:center;gap:.5rem;border-radius:999px;background:#fff;box-shadow:0 2px 9px #3b2a4509;color:var(--pink)}.search input{width:100%;border:0;outline:none;background:transparent;font:400 .85rem var(--ydc-body);color:var(--ink)}.filters{display:flex;gap:.4rem;overflow:auto;margin:0 -.3rem .9rem;padding:.2rem .3rem}.filters button{flex:0 0 auto;padding:.48rem .8rem;border:0;border-radius:999px;background:#fff;color:var(--ink);font:600 .72rem var(--ydc-body)}.filters button.selected{background:var(--pink);color:#fff}
    @media(max-width:620px) { .admin-shell{padding-bottom:6rem}.page-heading { align-items:flex-start;flex-direction:column }.product { flex-wrap:wrap }.product-info { flex-basis:calc(100% - 100px) }.edit { margin-left:90px } }
  `],
})
export class AdminProductsPage {
  readonly filters = [{ value: 'ALL', fr: 'Tout', en: 'All' }, { value: 'DRAFT', fr: 'Brouillon', en: 'Draft' }, { value: 'AVAILABLE', fr: 'Disponible', en: 'Available' }, { value: 'RESERVED', fr: 'Réservée', en: 'Reserved' }, { value: 'SOLD', fr: 'Vendue', en: 'Sold' }, { value: 'ARCHIVED', fr: 'Archivée', en: 'Archived' }] as const;
  readonly language = inject(LanguageService);
  private readonly api = inject(CatalogService);
  readonly products = signal<ProductAdmin[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly query = signal('');
  readonly statusFilter = signal<string>('ALL');
  filteredProducts(): ProductAdmin[] { const keyword = this.query().trim().toLocaleLowerCase(); return this.products().filter((product) => (this.statusFilter() === 'ALL' || product.status === this.statusFilter()) && (!keyword || `${product.title} ${product.brand}`.toLocaleLowerCase().includes(keyword))); }
  get t() { return copy[this.language.locale()]; }
  constructor() { this.load(); }
  load(): void {
    this.loading.set(true); this.error.set(false);
    this.api.adminProducts().subscribe({ next: (products) => { this.products.set(products); this.loading.set(false); }, error: () => { this.error.set(true); this.loading.set(false); } });
  }
  money(value: number): string { return `${new Intl.NumberFormat(this.language.locale() === 'fr' ? 'fr-MA' : 'en-US', { maximumFractionDigits: 0 }).format(value)} DH`; }
  status(status: ProductAdmin['status']): string { return status === 'DRAFT' ? this.t.draft : status === 'AVAILABLE' ? this.t.available : status === 'RESERVED' ? this.t.reserved : status === 'SOLD' ? this.t.sold : this.t.archived; }
}
