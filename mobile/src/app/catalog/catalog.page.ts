import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { CatalogFilter, CatalogService, Category, ProductSummary } from './catalog.service';
import { LanguageService } from '../shared/language.service';
import { StoreBottomNavComponent } from '../shared/store-bottom-nav.component';
import { FavoritesService } from '../favorites/favorites.service';

const copy = {
  fr: { search: 'Rechercher un mot-clé, une marque…', filters: 'Filtres', sort: 'Trier', newest: 'Nouveautés', low: 'Prix croissant', high: 'Prix décroissant', all: 'Tout', category: 'Catégorie', size: 'Taille', color: 'Couleur', brand: 'Marque', condition: 'État', any: 'Tous', min: 'Prix min. (DH)', max: 'Prix max. (DH)', reset: 'Réinitialiser', pieces: 'pièces', available: 'Disponible', reserved: 'Réservée', sold: 'Vendue', empty: 'Aucune pièce ne correspond à cette recherche.', error: 'Le catalogue ne répond pas pour le moment.', retry: 'Réessayer', previous: 'Précédent', next: 'Suivant', favoriteAdd: 'Ajouter aux favoris', favoriteRemove: 'Retirer des favoris' },
  en: { search: 'Search by keyword or brand…', filters: 'Filters', sort: 'Sort', newest: 'Newest', low: 'Price: low to high', high: 'Price: high to low', all: 'All', category: 'Category', size: 'Size', color: 'Color', brand: 'Brand', condition: 'Condition', any: 'Any', min: 'Min price (DH)', max: 'Max price (DH)', reset: 'Reset', pieces: 'pieces', available: 'Available', reserved: 'Reserved', sold: 'Sold', empty: 'No pieces match this search.', error: 'The collection is not available right now.', retry: 'Try again', previous: 'Previous', next: 'Next', favoriteAdd: 'Add to favorites', favoriteRemove: 'Remove from favorites' },
} as const;

@Component({
  selector: 'app-catalog-page',
  imports: [IonContent, IonIcon, FormsModule, RouterLink, StoreBottomNavComponent],
  template: `
    <ion-content [fullscreen]="true"><main class="catalog-shell">
      <header class="topbar"><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><div class="header-actions"><a routerLink="/favorites" [attr.aria-label]="language.locale() === 'fr' ? 'Favoris' : 'Favorites'"><ion-icon name="heart-outline" /></a><a routerLink="/cart" [attr.aria-label]="language.locale() === 'fr' ? 'Panier' : 'Shopping bag'"><ion-icon name="bag-handle-outline" /></a><button type="button" class="language-button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></div></header>
      <label class="search"><ion-icon name="search-outline" /><input type="search" [placeholder]="t.search" [(ngModel)]="filter.query" (ngModelChange)="applyFilters()"><button type="button" [hidden]="!filter.query" (click)="filter.query='';applyFilters()" [attr.aria-label]="language.locale() === 'fr' ? 'Effacer la recherche' : 'Clear search'">×</button></label>
      <div class="toolbar"><button class="filter-toggle" type="button" [attr.aria-expanded]="filtersOpen()" (click)="filtersOpen.update((open) => !open)"><span>☷</span>{{ t.filters }}@if (activeFilterCount() > 0) { <b>{{ activeFilterCount() }}</b> }</button><label class="sort">{{ t.sort }}<select [(ngModel)]="filter.sort" (ngModelChange)="applyFilters()"><option value="newest">{{ t.newest }}</option><option value="price-asc">{{ t.low }}</option><option value="price-desc">{{ t.high }}</option></select></label></div>
      <nav class="category-chips" [attr.aria-label]="t.category"><button type="button" [class.selected]="filter.categoryId === null" (click)="selectCategory(null)">{{ t.all }}</button>@for (category of categories(); track category.id) { <button type="button" [class.selected]="filter.categoryId === category.id" (click)="selectCategory(category.id)">{{ category.name }}</button> }</nav>
      @if (filtersOpen()) { <section class="filter-panel"><div class="filter-heading"><h2>{{ t.filters }}</h2><button type="button" (click)="reset()">{{ t.reset }}</button></div><label>{{ t.size }}<input [(ngModel)]="filter.size" (ngModelChange)="applyFilters()"></label><label>{{ t.color }}<input [(ngModel)]="filter.color" (ngModelChange)="applyFilters()"></label><label>{{ t.brand }}<input [(ngModel)]="filter.brand" (ngModelChange)="applyFilters()"></label><label>{{ t.condition }}<select [(ngModel)]="filter.conditionRating" (ngModelChange)="applyFilters()"><option [ngValue]="null">{{ t.any }}</option>@for (rating of [1,2,3,4,5]; track rating) { <option [ngValue]="rating">{{ rating }} / 5</option> }</select></label><div class="price-row"><label>{{ t.min }}<input type="number" min="0" [(ngModel)]="filter.minPrice" (ngModelChange)="applyFilters()"></label><label>{{ t.max }}<input type="number" min="0" [(ngModel)]="filter.maxPrice" (ngModelChange)="applyFilters()"></label></div></section> }
      <div class="results-heading"><strong>{{ resultCount() }} {{ t.pieces }}</strong>@if (activeFilterCount() > 0 || filter.query) { <button type="button" (click)="reset()">{{ t.reset }}</button> }</div>
      @if (loading()) { <p class="state" role="status">{{ language.locale() === 'fr' ? 'Chargement…' : 'Loading…' }}</p> }
      @else if (error()) { <div class="state"><p>{{ t.error }}</p><button type="button" (click)="load()">{{ t.retry }}</button></div> }
      @else if (products().length === 0) { <p class="state">{{ t.empty }}</p> }
      @else { <section class="product-grid">@for (product of products(); track product.id) { <article class="product-card"><a class="product-visual" [routerLink]="['/products', product.id]"><div class="image-frame">@if (product.primaryImageUrl) { <img [src]="product.primaryImageUrl" [alt]="product.title" loading="lazy"> } @else { <span>YDC</span> }</div><span class="badge" [class.reserved]="product.status === 'RESERVED'" [class.sold]="product.status === 'SOLD'">{{ status(product.status) }}</span></a><button class="favorite" type="button" (click)="favorites.toggle(product.id)" [attr.aria-label]="favorites.has(product.id) ? t.favoriteRemove : t.favoriteAdd"><ion-icon [name]="favorites.has(product.id) ? 'heart' : 'heart-outline'" /></button><div class="product-copy"><div class="brand-size"><span>{{ product.brand }}</span><span>{{ language.locale() === 'fr' ? 'Taille' : 'Size' }} {{ product.labelSize }}</span></div><h2><a [routerLink]="['/products', product.id]">{{ product.title }}</a></h2><div class="price">{{ money(product.price) }} @if (product.previousPrice) { <del>{{ money(product.previousPrice) }}</del> }</div></div></article> }</section> }
      @if (totalPages() > 1) { <nav class="pagination" [attr.aria-label]="language.locale() === 'fr' ? 'Pagination' : 'Pagination'"><button type="button" [disabled]="filter.page === 0" (click)="changePage(filter.page - 1)">{{ t.previous }}</button><span>{{ filter.page + 1 }} / {{ totalPages() }}</span><button type="button" [disabled]="filter.page + 1 >= totalPages()" (click)="changePage(filter.page + 1)">{{ t.next }}</button></nav> }
    </main><app-store-bottom-nav /></ion-content>
  `,
  styles: [`
    :host{--ink:#25152f;--pink:var(--ydc-pink);--line:var(--ydc-line);--muted:#7a5c86;font-family:var(--ydc-body)}
    .catalog-shell{width:min(100%,760px);min-height:100%;margin:auto;padding:0 1rem 7rem;background:var(--ydc-bg)}.topbar{position:sticky;top:0;z-index:4;height:4.5rem;display:flex;align-items:center;justify-content:space-between;background:rgba(248,243,234,.96);backdrop-filter:blur(14px);border-bottom:1px solid #3b2a4508}.wordmark{color:var(--ink);font:700 1.3rem/1 var(--ydc-heading);text-decoration:none;white-space:nowrap}.wordmark span{color:var(--pink)}.header-actions{display:flex;align-items:center;gap:.6rem}.header-actions>a,.language-button{width:2.7rem;height:2.7rem;display:grid;place-items:center;border:0;border-radius:50%;background:#fff;color:var(--ink);text-decoration:none;box-shadow:0 3px 12px #3b2a4509}.header-actions ion-icon{font-size:1.25rem}.language-button{border:1px solid var(--line);font-size:.68rem;font-weight:800}
    .search{height:3.25rem;margin:1rem 0 .75rem;padding:0 1rem;display:flex;align-items:center;gap:.7rem;border:1px solid #f4a9c5;border-radius:999px;background:white;color:#594046}.search ion-icon{font-size:1.15rem}.search input{width:100%;border:0;outline:0;background:transparent;color:var(--ink);font:400 .9rem var(--ydc-body)}.search button{border:0;background:transparent;color:var(--ink);font-size:1.4rem}
    .toolbar{display:flex;justify-content:space-between;align-items:center;gap:.75rem;margin:.75rem 0}.filter-toggle,.sort{height:2.8rem;padding:0 .9rem;display:flex;align-items:center;justify-content:center;gap:.5rem;border:1px solid var(--line);border-radius:999px;background:#fff;color:var(--ink);font:600 .82rem var(--ydc-body)}.filter-toggle b{min-width:1.2rem;height:1.2rem;display:grid;place-items:center;border-radius:50%;background:var(--pink);color:white;font-size:.65rem}.sort{gap:.35rem;color:var(--muted)}.sort select{max-width:8.2rem;border:0;background:transparent;color:var(--ink);font:700 .8rem var(--ydc-body)}
    .category-chips{display:flex;gap:.5rem;overflow-x:auto;padding:.25rem 0 .75rem;scrollbar-width:none}.category-chips::-webkit-scrollbar{display:none}.category-chips button{height:2.5rem;flex:0 0 auto;padding:0 1rem;border:1px solid var(--line);border-radius:999px;background:white;color:var(--ink);font:500 .8rem var(--ydc-body)}.category-chips button.selected{border-color:var(--pink);background:var(--pink);color:white}
    .filter-panel{margin:.25rem 0 1rem;padding:1rem;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem;border:1px solid var(--line);border-radius:1.1rem;background:white;box-shadow:0 6px 20px #3b2a4508}.filter-heading{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center}.filter-heading h2{margin:0;font:600 1rem var(--ydc-heading)}.filter-heading button,.results-heading button{border:0;background:none;color:var(--pink);font:600 .78rem var(--ydc-body)}.filter-panel label{display:grid;gap:.3rem;color:var(--muted);font-size:.68rem;font-weight:700}.filter-panel input,.filter-panel select{min-width:0;height:2.5rem;padding:.4rem .55rem;border:1px solid var(--line);border-radius:.55rem;background:#fff;color:var(--ink);font:400 .82rem var(--ydc-body)}.price-row{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:.75rem}
    .results-heading{display:flex;justify-content:space-between;align-items:center;margin:.2rem 0 .75rem;color:var(--ink);font:600 .86rem var(--ydc-body)}.product-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}.product-card{position:relative;min-width:0;overflow:hidden;border:1px solid #f5c7d7;border-radius:1.15rem;background:#fff;box-shadow:0 2px 7px #3b2a4508}.product-visual{position:relative;display:block;padding:.55rem .55rem 0;text-decoration:none}.image-frame{aspect-ratio:1/1.04;overflow:hidden;display:grid;place-items:center;border-radius:1rem;background:#f6f1f5;color:#b9aab7;font:700 1rem var(--ydc-heading)}.image-frame img{width:100%;height:100%;object-fit:cover}.badge{position:absolute;top:.9rem;left:.9rem;padding:.28rem .55rem;border-radius:999px;background:#1f7a4d;color:#fff;font-size:.57rem;font-weight:800;text-transform:uppercase}.badge.reserved{background:#f5ad18;color:#25152f}.badge.sold{background:#8a8190}.favorite{position:absolute;top:.85rem;right:.85rem;width:2.2rem;height:2.2rem;display:grid;place-items:center;border:0;border-radius:50%;background:#fff;color:var(--ink)}.favorite ion-icon{font-size:1.15rem}.product-copy{padding:.6rem .65rem .8rem}.brand-size{display:flex;justify-content:space-between;align-items:center;gap:.3rem;color:#594046;font-size:.58rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}.brand-size span+span{padding:.25rem .45rem;border-radius:999px;background:#fbd3e0;text-transform:none;letter-spacing:0}.product-copy h2{margin:.45rem 0 .35rem;font:500 .92rem/1.3 var(--ydc-heading)}.product-copy h2 a{color:var(--ink);text-decoration:none}.price{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;color:var(--pink);font:700 1.13rem var(--ydc-heading)}.price del{color:#8b7883;font:400 .75rem var(--ydc-body)}.state{padding:1.5rem .8rem;border:1px dashed var(--line);border-radius:1rem;color:var(--muted);text-align:center}.state button,.pagination button{padding:.65rem .9rem;border:0;border-radius:999px;background:var(--pink);color:white;font:700 .8rem var(--ydc-body)}.pagination{display:flex;justify-content:center;align-items:center;gap:1rem;margin:1.25rem 0}.pagination button:disabled{opacity:.45}
    @media(min-width:700px){.catalog-shell{padding-right:1.5rem;padding-left:1.5rem}.product-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}.product-copy h2{font-size:1rem}.image-frame{aspect-ratio:1/1.05}}
  `],
})
export class CatalogPage {
  readonly language = inject(LanguageService);
  readonly favorites = inject(FavoritesService);
  private readonly catalog = inject(CatalogService);
  readonly products = signal<ProductSummary[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly totalPages = signal(0);
  readonly resultCount = signal(0);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly filtersOpen = signal(false);
  readonly filter: CatalogFilter = { query: '', categoryId: null, size: '', color: '', brand: '', conditionRating: null, minPrice: null, maxPrice: null, sort: 'newest', page: 0 };
  readonly activeFilterCount = computed(() => [this.filter.categoryId !== null, !!this.filter.size.trim(), !!this.filter.color.trim(), !!this.filter.brand.trim(), this.filter.conditionRating !== null, this.filter.minPrice !== null, this.filter.maxPrice !== null].filter(Boolean).length);
  private request?: Subscription;
  get t() { return copy[this.language.locale()]; }

  constructor() {
    this.catalog.categories().subscribe({ next: (value) => this.categories.set(value), error: () => undefined });
    this.load();
  }
  load(): void {
    this.loading.set(true); this.error.set(false); this.request?.unsubscribe();
    this.request = this.catalog.list(this.filter).subscribe({
      next: (page) => { this.products.set(page.items); this.totalPages.set(page.totalPages); this.resultCount.set(page.totalItems); this.loading.set(false); },
      error: () => { this.error.set(true); this.loading.set(false); },
    });
  }
  applyFilters(): void { this.filter.page = 0; this.load(); }
  selectCategory(categoryId: number | null): void { this.filter.categoryId = categoryId; this.applyFilters(); }
  reset(): void { Object.assign(this.filter, { query: '', categoryId: null, size: '', color: '', brand: '', conditionRating: null, minPrice: null, maxPrice: null, sort: 'newest', page: 0 }); this.load(); }
  changePage(page: number): void { this.filter.page = page; this.load(); }
  money(value: number): string { return `${new Intl.NumberFormat(this.language.locale() === 'fr' ? 'fr-MA' : 'en-US', { maximumFractionDigits: 0 }).format(value)} DH`; }
  status(status: ProductSummary['status']): string { return status === 'AVAILABLE' ? this.t.available : status === 'RESERVED' ? this.t.reserved : this.t.sold; }
}
