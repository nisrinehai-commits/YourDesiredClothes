import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular';
import { LanguageService } from '../shared/language.service';

const copy = {
  fr: { title: 'Créer mon compte', intro: 'Rejoins le vestiaire et retrouve tes commandes.', name: 'Nom complet', email: 'Adresse e-mail', phone: 'Téléphone marocain', password: 'Mot de passe (8 caractères minimum)', terms: 'J’accepte les CGV', privacy: 'J’accepte la politique de confidentialité', submit: 'Créer mon compte', loading: 'Création…', back: 'Retour à l’accueil', success: 'Compte créé. La connexion sera disponible à la prochaine étape.', error: 'Impossible de créer le compte. Vérifie les informations et réessaie.', consent: 'Les deux consentements sont obligatoires.' },
  en: { title: 'Create your account', intro: 'Join the collection and keep track of your orders.', name: 'Full name', email: 'Email address', phone: 'Moroccan phone number', password: 'Password (at least 8 characters)', terms: 'I accept the terms and conditions', privacy: 'I accept the privacy policy', submit: 'Create account', loading: 'Creating…', back: 'Back to home', success: 'Account created. Sign in will be available in the next step.', error: 'Could not create your account. Check the details and try again.', consent: 'Both consents are required.' },
} as const;

@Component({
  selector: 'app-register-page',
  imports: [IonContent, FormsModule, RouterLink],
  template: `
    <ion-content [fullscreen]="true"><main class="auth-shell">
      <header><a class="wordmark" href="/home">YourDesired<span>Clothes</span></a><button type="button" class="lang" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header>
      <form class="auth-card" (ngSubmit)="submit()">
        <p class="eyebrow">YourDesiredClothes</p><h1>{{ t.title }}</h1><p class="intro">{{ t.intro }}</p>
        <label>{{ t.name }}<input name="fullName" autocomplete="name" required maxlength="120" [(ngModel)]="form.fullName"></label>
        <label>{{ t.email }}<input name="email" type="email" autocomplete="email" required [(ngModel)]="form.email"></label>
        <label>{{ t.phone }}<input name="phone" type="tel" autocomplete="tel" placeholder="06 12 34 56 78" required [(ngModel)]="form.phone"></label>
        <label>{{ t.password }}<input name="password" type="password" autocomplete="new-password" minlength="8" maxlength="72" required [(ngModel)]="form.password"></label>
        <label class="check"><input name="termsAccepted" type="checkbox" required [(ngModel)]="form.termsAccepted">{{ t.terms }}</label>
        <label class="check"><input name="privacyAccepted" type="checkbox" required [(ngModel)]="form.privacyAccepted">{{ t.privacy }}</label>
        @if (message()) { <p class="notice" role="status">{{ message() }}</p> }
        <button class="submit" type="submit" [disabled]="busy()">{{ busy() ? t.loading : t.submit }}</button>
        <a class="back" routerLink="/login">{{ language.locale() === 'fr' ? 'Déjà un compte ? Se connecter' : 'Already have an account? Sign in' }}</a>
        <a class="back" href="/home">{{ t.back }}</a>
      </form>
    </main></ion-content>
  `,
  styles: [`
    :host { --ink:#25152f; --pink:var(--ydc-pink); --line:var(--ydc-line); --muted:#776d7b; font-family:var(--ydc-body) }
    .auth-shell { width:min(100%,900px); min-height:100%; margin:auto; padding:0 1.25rem 2.5rem; display:grid; grid-template-rows:auto 1fr }
    header { min-height:76px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(37,21,47,.08) }
    .wordmark { color:var(--ink); text-decoration:none; font-weight:850; font-size:1.2rem; letter-spacing:-.06em }.wordmark span { color:var(--pink) }
    .lang { width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:white;color:var(--ink);font-weight:800 }
    .auth-card { align-self:center; justify-self:center; width:min(100%,480px); padding:clamp(1.4rem,5vw,2.7rem); margin-top:1.5rem; display:grid; gap:1rem; border:1px solid var(--line); border-radius:1.7rem; background:white; box-shadow:0 12px 30px #3b2a4510 }
    .eyebrow { margin:0; color:var(--muted); text-transform:uppercase; letter-spacing:.13em; font-size:.7rem; font-weight:800 } h1 { margin:0; color:var(--ink); font-size:clamp(2rem,7vw,2.8rem); letter-spacing:-.06em; line-height:1.05 }.intro { margin:-.35rem 0 .3rem; color:var(--muted); line-height:1.5 }
    label { display:grid; gap:.4rem; color:var(--ink); font-weight:700; font-size:.88rem } input:not([type=checkbox]) { box-sizing:border-box; width:100%; padding:.85rem 1rem; border:1px solid var(--line); border-radius:.8rem; background:#fff; color:var(--ink); font:inherit; font-weight:500 } input:focus-visible { outline:2px solid var(--pink); outline-offset:2px }
    .check { display:flex; align-items:flex-start; gap:.65rem; font-weight:550; line-height:1.4 }.check input { margin:.18rem 0 0; accent-color:var(--pink); width:1rem;height:1rem }
    .notice { margin:0; color:var(--ink); padding:.75rem; border-radius:.65rem; background:#fff1f5; font-size:.9rem }
    .submit { border:0; border-radius:999px; padding:.95rem 1.2rem; background:var(--pink); color:white; font:inherit; font-weight:800; cursor:pointer }.submit:disabled { opacity:.65;cursor:wait }.back { justify-self:center;color:var(--muted);font-size:.9rem;text-decoration:none }
  `],
})
export class RegisterPage {
  readonly language = inject(LanguageService);
  private readonly http = inject(HttpClient);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly form = { fullName: '', email: '', phone: '', password: '', termsAccepted: false, privacyAccepted: false };
  get t() { return copy[this.language.locale()]; }

  submit(): void {
    this.message.set('');
    if (!this.form.termsAccepted || !this.form.privacyAccepted) { this.message.set(this.t.consent); return; }
    this.busy.set(true);
    this.http.post('/api/v1/accounts/register', this.form).subscribe({
      next: () => { this.message.set(this.t.success); this.busy.set(false); },
      error: (error: HttpErrorResponse) => {
        this.message.set(error.status === 409 && error.error?.detail ? error.error.detail : (error.status === 400 && error.error?.detail ? error.error.detail : this.t.error));
        this.busy.set(false);
      },
    });
  }
}
