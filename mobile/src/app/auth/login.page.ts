import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { AuthService } from './auth.service';
import { LanguageService } from '../shared/language.service';

const copy = {
  fr: { title: 'Ravie de te revoir', intro: 'Connecte-toi pour retrouver ton espace.', email: 'Adresse e-mail', password: 'Mot de passe', submit: 'Se connecter', loading: 'Connexion…', create: 'Créer un compte', back: 'Retour à l’accueil', error: 'E-mail ou mot de passe incorrect. Réessaie dans quelques instants si ton compte est temporairement bloqué.' },
  en: { title: 'Welcome back', intro: 'Sign in to return to your account.', email: 'Email address', password: 'Password', submit: 'Sign in', loading: 'Signing in…', create: 'Create an account', back: 'Back to home', error: 'Email or password is incorrect. Try again later if your account is temporarily locked.' },
} as const;

@Component({
  selector: 'app-login-page',
  imports: [IonContent, FormsModule, RouterLink],
  template: `
    <ion-content [fullscreen]="true"><main class="auth-shell">
      <header><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><button type="button" class="lang" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header>
      <form class="auth-card" (ngSubmit)="submit()">
        <p class="eyebrow">YourDesiredClothes</p><h1>{{ t.title }}</h1><p class="intro">{{ t.intro }}</p>
        <label>{{ t.email }}<input name="email" type="email" autocomplete="email" required [(ngModel)]="form.email"></label>
        <label>{{ t.password }}<input name="password" type="password" autocomplete="current-password" required [(ngModel)]="form.password"></label>
        @if (message()) { <p class="notice" role="alert">{{ message() }}</p> }
        <button class="submit" type="submit" [disabled]="busy()">{{ busy() ? t.loading : t.submit }}</button>
        <a class="back" routerLink="/register">{{ t.create }}</a>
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
    label { display:grid; gap:.4rem; color:var(--ink); font-weight:700; font-size:.88rem } input { box-sizing:border-box; width:100%; padding:.85rem 1rem; border:1px solid var(--line); border-radius:.8rem; background:#fff; color:var(--ink); font:inherit; font-weight:500 } input:focus-visible { outline:2px solid var(--pink); outline-offset:2px }
    .notice { margin:0; color:var(--ink); padding:.75rem; border-radius:.65rem; background:#fff1f5; font-size:.9rem }
    .submit { border:0; border-radius:999px; padding:.95rem 1.2rem; background:var(--pink); color:white; font:inherit; font-weight:800; cursor:pointer }.submit:disabled { opacity:.65;cursor:wait }.back { justify-self:center;color:var(--muted);font-size:.9rem;text-decoration:none }
  `],
})
export class LoginPage {
  readonly language = inject(LanguageService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly form = { email: '', password: '' };
  get t() { return copy[this.language.locale()]; }

  submit(): void {
    this.message.set('');
    this.busy.set(true);
    this.auth.login(this.form.email, this.form.password).subscribe({
      next: (tokens) => {
        this.busy.set(false);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const destination = returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
          ? returnUrl
          : tokens.role === 'ADMIN' ? '/admin/products' : '/catalogue';
        void this.router.navigateByUrl(destination);
      },
      error: () => { this.message.set(this.t.error); this.busy.set(false); },
    });
  }
}
