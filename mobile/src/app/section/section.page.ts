import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { LanguageService } from '../shared/language.service';
import { AuthService } from '../auth/auth.service';
import { StoreBottomNavComponent } from '../shared/store-bottom-nav.component';

const sectionCopy = {
  catalogue: { fr: ['Catalogue', 'Les dernières pièces arriveront ici.'], en: ['Collection', 'The latest vintage pieces will appear here.'] },
  favorites: { fr: ['Favoris', 'Tes pièces enregistrées seront réunies ici.'], en: ['Saved pieces', 'Your saved pieces will be collected here.'] },
  profile: { fr: ['Ton espace', 'Connecte-toi ou crée un compte pour retrouver tes commandes.'], en: ['Your account', 'Sign in or create an account to see your orders.'] },
  cart: { fr: ['Ton panier', 'Le panier et la commande seront disponibles après connexion.'], en: ['Your bag', 'Your bag and checkout will be available after you sign in.'] },
  offers: { fr: ['Mes offres', 'La gestion des offres sera disponible quand le parcours de négociation sera intégré.'], en: ['My offers', 'Offers will appear here once the negotiation flow is connected.'] },
  privacy: { fr: ['Politique de confidentialité', 'Le texte de confidentialité doit encore être validé avant publication.'], en: ['Privacy policy', 'The privacy notice still needs approval before publication.'] },
} as const;

type Section = keyof typeof sectionCopy;

@Component({
  selector: 'app-section-page',
  imports: [IonContent, IonIcon, RouterLink, StoreBottomNavComponent],
  templateUrl: './section.page.html',
  styleUrl: './section.page.scss',
})
export class SectionPage {
  readonly route = inject(ActivatedRoute);
  readonly language = inject(LanguageService);
  readonly auth = inject(AuthService);

  get content() {
    const section = this.route.snapshot.data['section'] as Section;
    return sectionCopy[section][this.language.locale()];
  }

  toggleLanguage(): void {
    this.language.toggle();
  }

  logout(): void {
    this.auth.logout().subscribe();
  }
}

