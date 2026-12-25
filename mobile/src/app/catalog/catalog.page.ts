import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { CatalogFilter, CatalogService, Category, ProductSummary } from './catalog.service';
import { LanguageService } from '../shared/language.service';
import { Subscription } from 'rxjs';
import { StoreBottomNavComponent } from '../shared/store-bottom-nav.component';

const copy = {
  fr: { title: 'Le vestiaire', intro: 'Des pièces uniques, choisies avec soin.', filters: 'Affiner la sélection', category: 'Catégorie', size: 'Taille', color: 'Couleur', brand: 'Marque', condition: 'État', any: 'Tous', min: 'Prix min. (DH)', max: 'Prix max. (DH)', sort: 'Trier par', newest: 'Nouveautés', low: 'Prix croissant', high: 'Prix décroissant', reset: 'Réinitialiser', count: 'pièces', loading: 'Chargement du catalogue…', empty: 'Aucune pièce ne correspond à ces critères.', error: 'Le catalogue ne répond pas pour le moment.', retry: 'Réessayer', available: 'Disponible', reserved: 'Réservée', sold: 'Vendue', details: 'Voir la pièce', previous: 'Précédent', next: 'Suivant', home: 'Accueil' },
  en: { title: 'The collection', intro: 'One-of-a-kind finds, carefully selected.', filters: 'Refine the selection', category: 'Category', size: 'Size', color: 'Color', brand: 'Brand', condition: 'Condition', any: 'Any', min: 'Min price (DH)', max: 'Max price (DH)', sort: 'Sort by', newest: 'Newest', low: 'Price: low to high', high: 'Price: high to low', reset: 'Reset', count: 'items', loading: 'Loading collection…', empty: 'No pieces match these filters.', error: 'The collection is not available right now.', retry: 'Try again', available: 'Available', reserved: 'Reserved', sold: 'Sold', details: 'View piece', previous: 'Previous', next: 'Next', home: 'Home' },
} as const;

@Component({
  selector: 'app-catalog-page',
  imports: [IonContent, FormsModule, RouterLink, StoreBottomNavComponent],
  template: `
    <ion-content [fullscreen]="true"><main class="catalog-shell">
      <header><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><button class="lang" type="button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header>
      <section class="heading"><p class="eyebrow">YourDesiredClothes</p><h1>{{ t.title }}</h1><p>{{ t.intro }}</p></section>
      <section class="catalog-layout">
        <aside class="filters"><div class="filter-title"><h2>{{ t.filters }}</h2><button type="button" (click)="reset()">{{ t.reset }}</button></div>
          <label>{{ t.category }}<select [(ngModel)]="filter.categoryId" (ngModelChange)="applyFilters()"><option [ngValue]="null">{{ t.any }}</option>@for (category of categories(); track category.id) { <option [ngValue]="category.id">{{ category.name }}</option> }</select></label>
          <label>{{ t.size }}<input [(ngModel)]="filter.size" (ngModelChange)="applyFilters()"></label>
          <label>{{ t.color }}<input [(ngModel)]="filter.color" (ngModelChange)="applyFilters()"></label>
          <label>{{ t.brand }}<input [(ngModel)]="filter.brand" (ngModelChange)="applyFilters()"></label>
          <label>{{ t.condition }}<select [(ngModel)]="filter.conditionRating" (ngModelChange)="applyFilters()"><option [ngValue]="null">{{ t.any }}</option>@for (rating of [1,2,3,4,5]; track rating) { <option [ngValue]="rating">{{ rating }} / 5</option> }</select></label>
          <div class="price-row"><label>{{ t.min }}<input type="number" min="0" [(ngModel)]="filter.minPrice" (ngModelChange)="applyFilters()"></label><label>{{ t.max }}<input type="number" min="0" [(ngModel)]="filter.maxPrice" (ngModelChange)="applyFilters()"></label></div>
        </aside>
        <section class="results"><div class="results-toolbar"><strong>{{ resultCount() }} {{ t.count }}</strong><label>{{ t.sort }}<select [(ngModel)]="filter.sort" (ngModelChange)="applyFilters()"><option value="newest">{{ t.newest }}</option><option value="price-asc">{{ t.low }}</option><option value="price-desc">{{ t.high }}</option></select></label></div>
          @if (loading()) { <p class="state" role="status">{{ t.loading }}</p> }
          @else if (error()) { <div class="state"><p>{{ t.error }}</p><button type="button" (click)="load()">{{ t.retry }}</button></div> }
          @else if (products().length === 0) { <p class="state">{{ t.empty }}</p> }
          @else { <div class="product-grid">@for (product of products(); track product.id) {
            <a class="product-card" [routerLink]="['/products', product.id]">
              <div class="product-image">@if (product.primaryImageUrl) { <img [src]="product.primaryImageUrl" [alt]="product.title" loading="lazy"> } @else { <span aria-hidden="true">YDC</span> }
                <span class="badge" [class.reserved]="product.status === 'RESERVED'" [class.sold]="product.status === 'SOLD'">{{ status(product.status) }}</span>
              </div><div class="product-copy"><span class="brand">{{ product.brand }} · {{ product.labelSize }}</span><h3>{{ product.title }}</h3><strong>{{ money(product.price) }}</strong></div>
            </a>
          }</div>
          @if (totalPages() > 1) { <nav class="pagination" aria-label="Pagination"><button type="button" [disabled]="filter.page === 0" (click)="changePage(filter.page - 1)">{{ t.previous }}</button><span>{{ filter.page + 1 }} / {{ totalPages() }}</span><button type="button" [disabled]="filter.page + 1 >= totalPages()" (click)="changePage(filter.page + 1)">{{ t.next }}</button></nav> }
          }
        </section>
      </section>
    </main><app-store-bottom-nav /></ion-content>
  `,
  styles: [`
    :host { --ink:#25152f; --pink:#d64f79; --soft:#fff0f5; --line:#eadfe8; --muted:#776d7b; font-family:Inter,system-ui,sans-serif }
    .catalog-shell { width:min(100%,1180px); min-height:100%; margin:auto; padding:0 1.25rem 6rem } header { min-height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(37,21,47,.08) }.wordmark { color:var(--ink);text-decoration:none;font-weight:850;font-size:1.2rem;letter-spacing:-.06em }.wordmark span { color:var(--pink) }.lang { width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:white;color:var(--ink);font-weight:800 }
    .heading { padding:2.5rem 0 1.5rem }.eyebrow { margin:0 0 .5rem;color:var(--muted);text-transform:uppercase;letter-spacing:.13em;font-size:.7rem;font-weight:800 }.heading h1 { margin:0;color:var(--ink);font-size:clamp(2.2rem,7vw,3.6rem);letter-spacing:-.06em;line-height:1 }.heading>p:last-child { color:var(--muted) }
    .catalog-layout { display:grid;grid-template-columns:240px minmax(0,1fr);gap:2rem }.filters { align-self:start;padding:1.15rem;border:1px solid var(--line);border-radius:1rem;background:white;display:grid;gap:1rem }.filter-title { display:flex;align-items:center;justify-content:space-between;gap:.5rem }.filter-title h2 { margin:0;font-size:1rem;color:var(--ink) }.filter-title button { padding:0;border:0;background:none;color:var(--pink);font-weight:700;cursor:pointer }
    label { display:grid;gap:.35rem;color:var(--ink);font-size:.78rem;font-weight:700 }input,select { width:100%;box-sizing:border-box;padding:.65rem .7rem;border:1px solid var(--line);border-radius:.65rem;background:white;color:var(--ink);font:inherit;font-weight:500 }.price-row { display:grid;grid-template-columns:1fr 1fr;gap:.6rem }.results-toolbar { min-height:50px;display:flex;align-items:center;justify-content:space-between;gap:1rem;color:var(--ink) }.results-toolbar label { display:flex;align-items:center;gap:.5rem }.results-toolbar select { min-width:160px }
    .product-grid { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem }.product-card { min-width:0;overflow:hidden;border:1px solid var(--line);border-radius:1.1rem;background:white;color:var(--ink);text-decoration:none;transition:transform .18s,box-shadow .18s }.product-card:hover { transform:translateY(-3px);box-shadow:0 12px 30px #3b2a4510 }.product-image { aspect-ratio:4/4.7;position:relative;display:grid;place-items:center;background:#f6f1f5;color:#b9aab7;font-weight:800;font-size:1.2rem }.product-image img { width:100%;height:100%;object-fit:cover }.badge { position:absolute;left:.7rem;top:.7rem;padding:.38rem .65rem;border-radius:999px;background:#e4f5ed;color:#26754d;font-size:.68rem;font-weight:800 }.badge.reserved { background:#fff0d9;color:#986016 }.badge.sold { background:#eee9ef;color:#675b6d }.product-copy { padding:.85rem }.brand { color:var(--muted);font-size:.72rem;font-weight:700 }.product-copy h3 { min-height:2.6em;margin:.35rem 0;color:var(--ink);font-size:1rem;line-height:1.3 }.product-copy strong { color:var(--pink);font-size:1rem }.state { margin:2rem 0;padding:2rem;border:1px dashed var(--line);border-radius:1rem;color:var(--muted);text-align:center }.state button,.pagination button { border:0;border-radius:999px;padding:.7rem 1rem;background:var(--pink);color:white;font-weight:800 }.pagination { display:flex;align-items:center;justify-content:center;gap:1rem;margin:1.5rem }.pagination button:disabled { opacity:.45 }
    @media (max-width:760px) { .catalog-layout { grid-template-columns:1fr;gap:1rem }.filters { grid-template-columns:repeat(2,minmax(0,1fr)) }.filter-title { grid-column:1/-1 }.price-row { grid-column:1/-1 }.product-grid { grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem }.results-toolbar { align-items:flex-start;flex-direction:column;padding:.5rem 0 }.results-toolbar label { width:100%;justify-content:space-between }.product-copy { padding:.7rem }.product-copy h3 { font-size:.9rem } }
    @media (max-width:420px) { .filters { grid-template-columns:1fr }.filter-title,.price-row { grid-column:auto } }
  `],
})
export class CatalogPage {
  readonly language = inject(LanguageService);
  private readonly catalog = inject(CatalogService);
  readonly products = signal<ProductSummary[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly totalPages = signal(0);
  readonly resultCount = signal(0);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly filter: CatalogFilter = { categoryId: null, size: '', color: '', brand: '', conditionRating: null, minPrice: null, maxPrice: null, sort: 'newest', page: 0 };
  private request?: Subscription;
  get t() { return copy[this.language.locale()]; }

  constructor() {
    this.catalog.categories().subscribe({ next: (value) => this.categories.set(value), error: () => undefined });
    this.load();
  }
  load(): void {
    this.loading.set(true); this.error.set(false);
    this.request?.unsubscribe();
    this.request = this.catalog.list(this.filter).subscribe({
      next: (page) => { this.products.set(page.items); this.totalPages.set(page.totalPages); this.resultCount.set(page.totalItems); this.loading.set(false); },
      error: () => { this.error.set(true); this.loading.set(false); },
    });
  }
  applyFilters(): void { this.filter.page = 0; this.load(); }
  reset(): void { Object.assign(this.filter, { categoryId: null, size: '', color: '', brand: '', conditionRating: null, minPrice: null, maxPrice: null, sort: 'newest', page: 0 }); this.load(); }
  changePage(page: number): void { this.filter.page = page; this.load(); }
  money(value: number): string { return `${new Intl.NumberFormat(this.language.locale() === 'fr' ? 'fr-MA' : 'en-US', { maximumFractionDigits: 0 }).format(value)} DH`; }
  status(status: ProductSummary['status']): string { return status === 'AVAILABLE' ? this.t.available : status === 'RESERVED' ? this.t.reserved : this.t.sold; }
}
