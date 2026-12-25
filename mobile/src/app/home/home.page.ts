import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { LanguageService } from '../shared/language.service';
import { CatalogService, ProductSummary } from '../catalog/catalog.service';
import { StoreBottomNavComponent } from '../shared/store-bottom-nav.component';

const copy = {
  fr: {
    language: 'EN', languageLabel: 'Passer en anglais',
    latestDrop: 'Le vestiaire est ouvert',
    headline: 'Des pièces uniques.\nUne seconde histoire.',
    intro: 'Du vintage choisi avec soin, prêt à trouver sa prochaine garde-robe.',
    browse: 'Explorer le catalogue',
    latest: 'Dernières trouvailles', all: 'Tout voir',
    available: 'Disponible', size: 'Taille',
    soldTitle: 'Déjà adoptées', soldItems: 'Quelques pièces ont déjà trouvé leur nouvelle maison.',
    delivery: 'Livraison offerte dès 3 articles, ou dès 2 articles à partir de 300 DH.',
    home: 'Accueil', catalogue: 'Catalogue', favorites: 'Favoris', profile: 'Profil',
    demo: 'Le dernier drop', empty: 'Aucun drop n’est publié pour le moment.', loading: 'Chargement des dernières pièces…',
  },
  en: {
    language: 'FR', languageLabel: 'Switch to French',
    latestDrop: 'The vintage rack is open',
    headline: 'One-of-a-kind finds.\nReady for another story.',
    intro: 'Thoughtfully picked vintage, ready for its next wardrobe.',
    browse: 'Explore the collection',
    latest: 'Fresh finds', all: 'See all',
    available: 'Available', size: 'Size',
    soldTitle: 'Already re-loved', soldItems: 'A few pieces have found a new home.',
    delivery: 'Free delivery with 3 items, or from 2 items when you spend 300 DH.',
    home: 'Home', catalogue: 'Collection', favorites: 'Saved', profile: 'Profile',
    demo: 'The latest drop', empty: 'There is no published drop yet.', loading: 'Loading the latest pieces…',
  },
} as const;

@Component({
  selector: 'app-home-page',
  imports: [IonContent, IonIcon, RouterLink, StoreBottomNavComponent],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage {
  readonly language = inject(LanguageService);
  private readonly catalog = inject(CatalogService);
  readonly products = signal<ProductSummary[]>([]);
  readonly loading = signal(true);

  constructor() {
    this.catalog.latestDrop().subscribe({
      next: (feed) => { this.products.set(feed.products.items.slice(0, 3)); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  get t() {
    return copy[this.language.locale()];
  }

  toggleLanguage(): void {
    this.language.toggle();
  }

  status(status: ProductSummary['status']): string {
    if (status === 'AVAILABLE') return this.t.available;
    return this.language.locale() === 'fr' ? (status === 'RESERVED' ? 'Réservée' : 'Vendue') : (status === 'RESERVED' ? 'Reserved' : 'Sold');
  }
  money(value: number): string { return `${new Intl.NumberFormat(this.language.locale() === 'fr' ? 'fr-MA' : 'en-US', { maximumFractionDigits: 0 }).format(value)} DH`; }
}

