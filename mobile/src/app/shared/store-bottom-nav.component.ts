import { Component, inject } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { Router, RouterLink } from '@angular/router';
import { LanguageService } from './language.service';

const copy = {
  fr: { label: 'Navigation principale', home: 'Accueil', catalogue: 'Catalogue', favorites: 'Favoris', profile: 'Profil' },
  en: { label: 'Main navigation', home: 'Home', catalogue: 'Collection', favorites: 'Saved', profile: 'Profile' },
} as const;

@Component({
  selector: 'app-store-bottom-nav',
  imports: [IonIcon, RouterLink],
  template: `<nav [attr.aria-label]="t.label">
    <a routerLink="/home" [class.active]="router.url === '/home' || router.url === '/'" [attr.aria-current]="router.url === '/home' || router.url === '/' ? 'page' : null"><ion-icon name="home-outline" /><span>{{ t.home }}</span></a>
    <a routerLink="/catalogue" [class.active]="router.url.startsWith('/catalogue') || router.url.startsWith('/products/')" [attr.aria-current]="router.url.startsWith('/catalogue') || router.url.startsWith('/products/') ? 'page' : null"><ion-icon name="search-outline" /><span>{{ t.catalogue }}</span></a>
    <a routerLink="/favorites" [class.active]="router.url.startsWith('/favorites')" [attr.aria-current]="router.url.startsWith('/favorites') ? 'page' : null"><ion-icon name="heart-outline" /><span>{{ t.favorites }}</span></a>
    <a routerLink="/profile" [class.active]="router.url.startsWith('/profile')" [attr.aria-current]="router.url.startsWith('/profile') ? 'page' : null"><ion-icon name="person-outline" /><span>{{ t.profile }}</span></a>
  </nav>`,
  styles: [`:host{position:fixed;z-index:20;right:0;bottom:0;left:0;display:block}nav{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);padding:.55rem max(1rem,env(safe-area-inset-right)) calc(.55rem + env(safe-area-inset-bottom)) max(1rem,env(safe-area-inset-left));border-top:1px solid rgba(37,21,47,.08);background:rgba(248,243,234,.97);backdrop-filter:blur(16px)}a{display:grid;justify-items:center;gap:.2rem;color:#8b7883;text-decoration:none;font-size:.68rem;font-weight:700}a ion-icon{font-size:1.25rem}a.active{color:#d6246e}@media(min-width:900px){nav{margin-bottom:1rem;border:1px solid rgba(37,21,47,.08);border-radius:1rem;box-shadow:0 6px 20px rgba(37,21,47,.08)}}`],
})
export class StoreBottomNavComponent {
  readonly router = inject(Router);
  readonly language = inject(LanguageService);
  get t() { return copy[this.language.locale()]; }
}
