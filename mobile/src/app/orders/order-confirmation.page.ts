import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { OrderResponse, OrderService } from './order.service';
import { LanguageService } from '../shared/language.service';

const copy = {
  fr: { title: 'Commande confirmée', loading: 'Chargement de la commande…', missing: 'Commande introuvable.', number: 'Numéro de commande', status: 'Statut', waiting: 'En attente', delivery: 'Livraison à', address: 'Adresse', items: 'Articles', total: 'Total à régler à la livraison', payment: 'Paiement en espèces à la livraison.', delay: 'Délai estimé', home: 'Retour à l’accueil' },
  en: { title: 'Order confirmed', loading: 'Loading order…', missing: 'Order not found.', number: 'Order number', status: 'Status', waiting: 'Pending', delivery: 'Delivery to', address: 'Address', items: 'Items', total: 'Total due on delivery', payment: 'Cash on delivery.', delay: 'Estimated delivery', home: 'Back to home' },
} as const;

@Component({
  selector: 'app-order-confirmation-page', imports: [IonContent, RouterLink],
  template: `<ion-content><main><header><a routerLink="/home">YourDesired<span>Clothes</span></a><button type="button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header><h1>{{ t.title }}</h1>@if (loading()) { <p>{{ t.loading }}</p> } @else if (!order()) { <p>{{ t.missing }}</p> } @else { <section class="card"><p class="success">✓</p><p>{{ t.number }}</p><strong class="number">{{ order()!.orderNumber }}</strong><p>{{ t.status }} · {{ t.waiting }}</p><h2>{{ t.items }}</h2>@for (item of order()!.items; track $index) { <div class="line"><span>{{ item.title }} · {{ item.brand }} · {{ item.size }}</span><strong>{{ money(item.unitPrice) }}</strong></div> }<div class="line total"><span>{{ t.total }}</span><strong>{{ money(order()!.total) }}</strong></div><p>{{ t.payment }}</p><h2>{{ t.delivery }} {{ order()!.city }}</h2><p>{{ order()!.fullName }} · {{ order()!.phone }}<br>{{ order()!.address }}{{ order()!.addressComplement ? ' · ' + order()!.addressComplement : '' }}</p><p>{{ t.delay }} : {{ order()!.deliveryDaysMin }}–{{ order()!.deliveryDaysMax }} {{ language.locale() === 'fr' ? 'jours' : 'days' }}</p></section><a class="cta" routerLink="/home">{{ t.home }}</a> }</main></ion-content>`,
  styles: [`main{max-width:700px;margin:auto;padding:1rem 1.25rem 3rem;color:#25152f;font-family:var(--ydc-body)}header{height:64px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--ydc-line);margin-bottom:1.2rem}header>a{font-weight:850;color:#25152f;text-decoration:none}header span{color:var(--ydc-pink)}h1{font-size:2.2rem;letter-spacing:-.05em}.card{padding:1.4rem;border:1px solid var(--ydc-line);border-radius:1rem}.success{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#e4f5ed;color:#26754d;font-size:1.4rem;font-weight:900}.number{font-size:1.3rem;color:var(--ydc-pink)}.line{display:flex;justify-content:space-between;gap:1rem;padding:.8rem 0;border-bottom:1px solid var(--ydc-line)}.total{font-weight:850}h2{margin:1.5rem 0 .6rem;font-size:1.1rem}.cta{display:inline-block;margin-top:1rem;padding:.9rem 1.2rem;border-radius:999px;background:var(--ydc-pink);color:white;text-decoration:none;font-weight:850}`],
})
export class OrderConfirmationPage {
  readonly language = inject(LanguageService); readonly loading = signal(true); readonly order = signal<OrderResponse | null>(null); private readonly service = inject(OrderService); private readonly route = inject(ActivatedRoute);
  get t() { return copy[this.language.locale()]; }
  constructor() { const number = this.route.snapshot.paramMap.get('orderNumber') ?? ''; this.service.get(number).subscribe({ next: (result) => { this.order.set(result); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  money(value: number): string { return `${new Intl.NumberFormat(this.language.locale() === 'fr' ? 'fr-MA' : 'en-US', { maximumFractionDigits: 0 }).format(value)} DH`; }
}
