import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { LanguageService } from '../shared/language.service';
import { AdminBottomNavComponent } from './admin-bottom-nav.component';

const copy = {
  fr: { orders: ['Commandes', 'La liste, les filtres et les changements de statut des commandes restent à intégrer.'], offers: ['Offres', 'La gestion des propositions et contre-propositions reste à intégrer.'], more: ['Plus', 'Accès rapide aux outils d’administration.'], pieces: 'Gérer les pièces', drops: 'Gérer les drops', delivery: 'Villes et tarifs de livraison' },
  en: { orders: ['Orders', 'Order lists, filters and status changes still need to be integrated.'], offers: ['Offers', 'Offer and counter-offer management still needs to be integrated.'], more: ['More', 'Quick access to administration tools.'], pieces: 'Manage pieces', drops: 'Manage drops', delivery: 'Cities and delivery rates' },
} as const;
@Component({ selector: 'app-admin-placeholder-page', imports: [IonContent, RouterLink, AdminBottomNavComponent], template: `<ion-content><main><header><span class="eyebrow">Administration</span><button (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header><h1>{{ content[0] }}</h1>@if (section !== 'more') { <section class="notice"><p>{{ content[1] }}</p></section> } @else { <p class="intro">{{ content[1] }}</p><a class="row" routerLink="/admin/products">{{ t.pieces }} →</a><a class="row" routerLink="/admin/drops">{{ t.drops }} →</a><a class="row" routerLink="/admin/delivery-zones">{{ t.delivery }} →</a> }</main><app-admin-bottom-nav /></ion-content>`, styles: [`main{max-width:760px;min-height:100%;margin:auto;padding:1rem 1rem 6rem;color:var(--ydc-ink);font-family:var(--ydc-body)}header{height:3.5rem;display:flex;align-items:center;justify-content:space-between}.eyebrow{font-size:.7rem;font-weight:800;letter-spacing:.13em;text-transform:uppercase;color:#786b75}header button{border:1px solid var(--ydc-line);border-radius:999px;background:#fff;padding:.55rem .8rem;font-weight:700}h1{margin:.8rem 0 1.5rem;font:700 2rem var(--ydc-heading);letter-spacing:-.05em}.notice{padding:1.2rem;border:1px solid var(--ydc-line);border-radius:1.2rem;background:#fff;color:#786b75;line-height:1.6}.row{display:block;margin:.7rem 0;padding:1rem;border:1px solid var(--ydc-line);border-radius:1rem;background:#fff;color:var(--ydc-ink);font-weight:700;text-decoration:none}.intro{color:#786b75}`] })
export class AdminPlaceholderPage {
  readonly language = inject(LanguageService); private readonly route = inject(ActivatedRoute);
  get section(): 'orders' | 'offers' | 'more' { return this.route.snapshot.data['section']; }
  get t() { return copy[this.language.locale()]; }
  get content() { return this.t[this.section]; }
}
