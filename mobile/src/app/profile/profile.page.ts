import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { AuthService } from '../auth/auth.service';
import { LanguageService } from '../shared/language.service';
import { StoreBottomNavComponent } from '../shared/store-bottom-nav.component';

interface ProfileData { id: number; fullName: string; email: string; phone: string; role: string; }
const copy = {
  fr: { title: 'Profil', orders: 'Mes commandes', offers: 'Mes offres', favorites: 'Favoris', addresses: 'Adresses enregistrées', notifications: 'Notifications', alerts: 'Alertes des nouveaux drops', alertsHelp: 'Recevoir une alerte lorsqu’un nouveau drop est publié.', legal: 'CGV', privacy: 'Politique de confidentialité', whatsapp: 'Contacter la boutique sur WhatsApp', logout: 'Se déconnecter', delete: 'Supprimer mon compte', signIn: 'Se connecter', register: 'Créer un compte', loadError: 'Impossible de charger votre profil.' },
  en: { title: 'Profile', orders: 'My orders', offers: 'My offers', favorites: 'Favorites', addresses: 'Saved addresses', notifications: 'Notifications', alerts: 'New drop alerts', alertsHelp: 'Get an alert when a new drop is published.', legal: 'Terms of sale (CGV)', privacy: 'Privacy policy', whatsapp: 'Contact the shop on WhatsApp', logout: 'Log out', delete: 'Delete my account', signIn: 'Sign in', register: 'Create an account', loadError: 'Your profile could not be loaded.' },
} as const;

@Component({
  selector: 'app-profile-page', imports: [IonContent, IonIcon, RouterLink, StoreBottomNavComponent],
  template: `<ion-content [fullscreen]="true"><main class="profile-shell">
    <header><h1>{{ t.title }}</h1><button class="language" type="button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header>
    @if (profile()) { <section class="bio"><div class="avatar">{{ initials() }}</div><h2>{{ profile()!.fullName }}</h2><p>{{ profile()!.email }}</p><p>{{ profile()!.phone }}</p></section> }
    @else if (auth.accessToken()) { <p class="load-error">{{ t.loadError }}</p> }
    @else { <section class="bio"><div class="avatar">YD</div><h2>{{ language.locale() === 'fr' ? 'Bienvenue' : 'Welcome' }}</h2><p><a routerLink="/login">{{ t.signIn }}</a> · <a routerLink="/register">{{ t.register }}</a></p></section> }
    <section class="card menu">
      <a routerLink="/my-orders"><span class="round"><ion-icon name="bag-handle-outline" /></span><b>{{ t.orders }}</b><ion-icon class="chevron" name="chevron-forward-outline" /></a>
      <a routerLink="/my-offers"><span class="round"><ion-icon name="pricetag-outline" /></span><b>{{ t.offers }}</b><ion-icon class="chevron" name="chevron-forward-outline" /></a>
      <a routerLink="/favorites"><span class="round"><ion-icon name="heart-outline" /></span><b>{{ t.favorites }}</b><ion-icon class="chevron" name="chevron-forward-outline" /></a>
      <a routerLink="/saved-addresses"><span class="round"><ion-icon name="location-outline" /></span><b>{{ t.addresses }}</b><ion-icon class="chevron" name="chevron-forward-outline" /></a>
    </section>
    <section class="card notifications"><h3>{{ t.notifications }}</h3><div class="toggle-row"><div><b>{{ t.alerts }}</b><p>{{ t.alertsHelp }}</p></div><button type="button" role="switch" [attr.aria-checked]="alerts()" [class.enabled]="alerts()" (click)="toggleAlerts()"><span></span></button></div></section>
    <section class="card menu legal">
      <a href="/legal/cgv-v0.1.pdf" target="_blank" rel="noopener"><span class="round"><ion-icon name="document-text-outline" /></span><b>{{ t.legal }}</b><ion-icon class="chevron" name="chevron-forward-outline" /></a>
      <a routerLink="/privacy"><span class="round"><ion-icon name="shield-outline" /></span><b>{{ t.privacy }}</b><ion-icon class="chevron" name="chevron-forward-outline" /></a>
      @if (whatsappUrl()) { <a [href]="whatsappUrl()!" target="_blank" rel="noopener"><span class="round"><ion-icon name="chatbubble-ellipses-outline" /></span><b>{{ t.whatsapp }}</b><ion-icon class="chevron" name="chevron-forward-outline" /></a> } @else { <div class="unavailable-row"><span class="round"><ion-icon name="chatbubble-ellipses-outline" /></span><b>{{ t.whatsapp }}</b></div> }
    </section>
    @if (auth.accessToken()) { <footer><button class="logout" type="button" (click)="logout()">{{ t.logout }}</button><button class="delete" type="button" (click)="deleteAccount()">{{ t.delete }}</button></footer> }
  </main><app-store-bottom-nav /></ion-content>`,
  styles: [`:host{font-family:var(--ydc-body)}.profile-shell{width:min(100%,600px);min-height:100%;margin:0 auto;padding:0 1rem 7.5rem;background:var(--ydc-bg);color:var(--ydc-ink)}header{position:sticky;top:0;z-index:3;height:4.5rem;display:flex;align-items:center;justify-content:space-between;background:rgba(248,243,234,.92);backdrop-filter:blur(16px)}h1{margin:0;font:700 1.6rem var(--ydc-heading);letter-spacing:-.04em}.language{height:2.4rem;padding:0 .7rem;border:1px solid var(--ydc-line);border-radius:999px;background:white;color:var(--ydc-ink);font:700 .7rem var(--ydc-body)}.bio{padding:1rem 0 2rem;text-align:center}.avatar{width:7.2rem;height:7.2rem;margin:0 auto 1rem;display:grid;place-items:center;border-radius:50%;background:#ffd9e1;color:#3f001a;font:700 2rem var(--ydc-heading);box-shadow:0 2px 6px #25152f12}.bio h2{margin:0 0 .55rem;font:600 1.55rem var(--ydc-heading)}.bio p{margin:.2rem 0;color:#594046}.bio a{color:var(--ydc-pink);font-weight:700}.card{margin:0 0 1.1rem;border:1px solid #f5c7d7;border-radius:2.1rem;background:#fff;box-shadow:0 4px 16px #3b2a4508}.menu{padding:0 1.2rem}.menu>a{min-height:5.25rem;display:grid;grid-template-columns:3rem 1fr 1.4rem;align-items:center;gap:.9rem;color:var(--ydc-ink);text-decoration:none}.menu>a+a{border-top:1px solid #f5c7d7}.unavailable-row{min-height:5.25rem;display:grid;grid-template-columns:3rem 1fr;align-items:center;gap:.9rem;color:var(--ydc-ink)}.menu b,.notifications b{font-size:.95rem;font-weight:700}.round{width:3rem;height:3rem;display:grid;place-items:center;border-radius:50%;background:#fbd3e0;color:var(--ydc-pink)}.round ion-icon{font-size:1.4rem}.chevron{color:#8d6f76;font-size:1.2rem}.notifications{padding:1.2rem 1.25rem}.notifications h3{margin:0 0 1rem;font:700 1rem var(--ydc-body)}.toggle-row{display:flex;align-items:center;justify-content:space-between;gap:1rem}.toggle-row p{margin:.45rem 0 0;color:#594046;font-size:.84rem;line-height:1.55}.toggle-row button{flex:0 0 4.2rem;width:4.2rem;height:2.5rem;padding:.18rem;border:0;border-radius:999px;background:#8d6f76;transition:background .15s}.toggle-row button.enabled{background:var(--ydc-pink)}.toggle-row button span{display:block;width:2.1rem;height:2.1rem;border-radius:50%;background:#fff;box-shadow:0 1px 4px #0002;transition:transform .15s}.toggle-row button.enabled span{transform:translateX(1.7rem)}footer{display:grid;justify-items:center;gap:.5rem;padding:1.2rem 0}.logout,.delete{border:0;background:transparent;color:var(--ydc-ink);font:600 1rem var(--ydc-body);padding:.5rem 1rem}.delete{color:#b3261e;text-decoration:underline;font-size:.9rem}.load-error{text-align:center;padding:1rem;color:#a2385e}@media(max-width:390px){.profile-shell{padding-right:.8rem;padding-left:.8rem}.menu{padding:0 .85rem}.menu>a{gap:.65rem}.menu b{font-size:.86rem}}`],
})
export class ProfilePage {
  readonly language = inject(LanguageService); readonly auth = inject(AuthService); private readonly http = inject(HttpClient);
  readonly profile = signal<ProfileData | null>(null); readonly alerts = signal(localStorage.getItem('ydc.drop-alerts') !== 'false');
  whatsappUrl(): string | null { const number = localStorage.getItem('ydc.shop-whatsapp')?.replace(/\D/g, ''); return number ? `https://wa.me/${number}` : null; }
  constructor() { this.auth.restoreSession().subscribe(() => { if (this.auth.accessToken()) this.load(); }); }
  get t() { return copy[this.language.locale()]; }
  initials(): string { return (this.profile()?.fullName ?? '').trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toLocaleUpperCase(); }
  toggleAlerts(): void { this.alerts.update((value) => !value); localStorage.setItem('ydc.drop-alerts', String(this.alerts())); }
  logout(): void { this.auth.logout().subscribe(() => this.profile.set(null)); }
  deleteAccount(): void { window.alert(this.language.locale() === 'fr' ? 'La suppression du compte doit être traitée par le support pour le moment.' : 'Account deletion must currently be handled by support.'); }
  private load(): void { this.http.get<ProfileData>('/api/v1/accounts/me').subscribe({ next: (data) => this.profile.set(data), error: () => this.profile.set(null) }); }
}
