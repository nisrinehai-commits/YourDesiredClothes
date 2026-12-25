import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { LanguageService } from '../shared/language.service';

const copy = {
  fr: {
    language: 'EN', languageLabel: 'Passer en anglais',
    latestDrop: 'Le vestiaire vient de s’ouvrir',
    headline: 'Des pièces uniques.\nUne seconde histoire.',
    intro: 'Du vintage choisi avec soin, prêt à trouver sa prochaine garde-robe.',
    browse: 'Explorer le catalogue',
    latest: 'Dernières trouvailles', all: 'Tout voir',
    available: 'Disponible', size: 'Taille',
    soldTitle: 'Déjà adoptées', soldItems: 'Quelques pièces ont déjà trouvé leur nouvelle maison.',
    delivery: 'Livraison offerte dès 3 articles, ou dès 2 articles à partir de 300 DH.',
    home: 'Accueil', catalogue: 'Catalogue', favorites: 'Favoris', profile: 'Profil',
    demo: 'Sélection de démonstration',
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
    demo: 'Demo selection',
  },
} as const;

@Component({
  selector: 'app-home-page',
  imports: [IonContent, IonIcon, RouterLink],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage {
  readonly language = inject(LanguageService);
  readonly products = [
    { brand: 'Levi’s', title: 'Vintage 501 Original', size: 'M', price: 180, art: 'denim', image: 'products/vintage-denim.svg' },
    { brand: 'Carhartt', title: 'Detroit Duck Jacket', size: 'L', price: 420, art: 'jacket', image: 'products/vintage-jacket.svg' },
    { brand: 'Ralph Lauren', title: 'Classic Cotton Knit', size: 'S', price: 190, art: 'knit', image: 'products/vintage-knit.svg' },
  ];

  get t() {
    return copy[this.language.locale()];
  }

  toggleLanguage(): void {
    this.language.toggle();
  }
}

