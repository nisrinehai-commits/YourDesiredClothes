import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { CatalogService, DeliveryZoneAdmin, DeliveryZoneAdminInput } from '../catalog/catalog.service';
import { LanguageService } from '../shared/language.service';
import { AdminBottomNavComponent } from './admin-bottom-nav.component';

const copy = {
  fr: { title: 'Zones de livraison', intro: 'Tarifs Sendit et frais facturés par ville.', city: 'Ville', provider: 'Coût Sendit (DH)', customer: 'Frais cliente (DH)', min: 'Délai min. (jours)', max: 'Délai max. (jours)', active: 'Ville desservie', save: 'Enregistrer la ville', add: 'Ajouter une ville', edit: 'Modifier', cancel: 'Annuler', status: 'État', on: 'Active', off: 'Inactive', empty: 'Aucune ville configurée.', loading: 'Chargement…', error: 'Impossible d’enregistrer cette zone.', ok: 'Zone enregistrée.', back: 'Accueil' },
  en: { title: 'Delivery zones', intro: 'Sendit and customer fees for each city.', city: 'City', provider: 'Sendit cost (DH)', customer: 'Customer fee (DH)', min: 'Min delivery days', max: 'Max delivery days', active: 'City is served', save: 'Save city', add: 'Add a city', edit: 'Edit', cancel: 'Cancel', status: 'Status', on: 'Active', off: 'Inactive', empty: 'No cities configured.', loading: 'Loading…', error: 'Could not save this zone.', ok: 'Zone saved.', back: 'Home' },
} as const;

@Component({
  selector: 'app-admin-delivery-zones-page',
  imports: [IonContent, FormsModule, RouterLink, AdminBottomNavComponent],
  template: `
    <ion-content [fullscreen]="true"><main class="admin-shell"><header><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><button class="lang" type="button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header>
      <a class="back" routerLink="/profile">← {{ t.back }}</a><p class="eyebrow">Administration</p><h1>{{ t.title }}</h1><p class="intro">{{ t.intro }}</p>
      @if (message()) { <p class="message" role="status">{{ message() }}</p> } @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      <form class="zone-form" (ngSubmit)="save()"><div class="fields"><label>{{ t.city }}<input name="city" required maxlength="100" [(ngModel)]="form.city"></label><label>{{ t.provider }}<input name="providerCost" type="number" min="0" step="0.5" required [(ngModel)]="form.providerCost"></label><label>{{ t.customer }}<input name="customerFee" type="number" min="0" step="0.5" required [(ngModel)]="form.customerFee"></label><label>{{ t.min }}<input name="daysMin" type="number" min="0" max="90" step="1" required [(ngModel)]="form.daysMin"></label><label>{{ t.max }}<input name="daysMax" type="number" min="0" max="90" step="1" required [(ngModel)]="form.daysMax"></label><label class="active"><input name="active" type="checkbox" [(ngModel)]="form.active">{{ t.active }}</label></div><div class="actions"><button class="primary" type="submit" [disabled]="saving()">{{ saving() ? t.loading : (editingId() ? t.save : t.add) }}</button>@if (editingId()) { <button class="secondary" type="button" (click)="reset()">{{ t.cancel }}</button> }</div></form>
      @if (zones().length === 0) { <p class="state">{{ loading() ? t.loading : t.empty }}</p> } @else { <section class="zone-list">@for (zone of zones(); track zone.id) { <article class="zone"><div><h2>{{ zone.city }}</h2><p>{{ t.provider }}: {{ money(zone.providerCost) }} · {{ t.customer }}: {{ money(zone.customerFee) }}</p><small>{{ zone.daysMin }}–{{ zone.daysMax }} {{ language.locale() === 'fr' ? 'jours' : 'days' }} · {{ zone.active ? t.on : t.off }}</small></div><button class="edit" type="button" (click)="edit(zone)">{{ t.edit }}</button></article> }</section> }
    </main><app-admin-bottom-nav /></ion-content>
  `,
  styles: [`
    :host { --ink:#25152f;--pink:var(--ydc-pink);--line:var(--ydc-line);--muted:#776d7b;font-family:var(--ydc-body) }.admin-shell { width:min(100%,920px);min-height:100%;margin:auto;padding:0 1.25rem 3rem }header { min-height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(37,21,47,.08) }.wordmark { color:var(--ink);text-decoration:none;font-weight:850;font-size:1.2rem;letter-spacing:-.06em }.wordmark span { color:var(--pink) }.lang { width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:white;color:var(--ink);font-weight:800 }.back { display:inline-block;margin:1.3rem 0;color:var(--muted);text-decoration:none;font-size:.9rem;font-weight:700 }.eyebrow { margin:0 0 .35rem;color:var(--muted);text-transform:uppercase;letter-spacing:.13em;font-size:.7rem;font-weight:800 }h1 { margin:0;color:var(--ink);font-size:clamp(2rem,5vw,3rem);letter-spacing:-.06em }.intro { color:var(--muted);line-height:1.5 }.zone-form { margin:1.2rem 0;padding:1.2rem;border:1px solid var(--line);border-radius:1rem;background:white }.fields { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.85rem }label { display:grid;gap:.4rem;color:var(--ink);font-size:.82rem;font-weight:700 }input:not([type=checkbox]) { width:100%;box-sizing:border-box;padding:.75rem .8rem;border:1px solid var(--line);border-radius:.65rem;background:white;color:var(--ink);font:inherit;font-weight:500 }.active { display:flex;align-items:center;gap:.6rem }.active input { accent-color:var(--pink) }.actions { display:flex;gap:.6rem;margin-top:1rem }.actions button,.edit { border:0;border-radius:999px;padding:.7rem .95rem;font:inherit;font-size:.82rem;font-weight:800;cursor:pointer }.primary { background:var(--pink);color:white }.secondary,.edit { background:#f3edf2;color:var(--ink) }.zone-list { display:grid;gap:.65rem }.zone { display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.9rem 1rem;border:1px solid var(--line);border-radius:.9rem;background:white }.zone h2 { margin:0;color:var(--ink);font-size:1rem }.zone p { margin:.4rem 0;color:var(--muted);font-size:.78rem }.zone small { color:var(--muted) }.state,.message,.error { padding:1rem;border-radius:.8rem;background:#f6f2f5;color:var(--muted);text-align:center }.message { background:#eef8f2;color:#26754d }.error { background:#fff0f3;color:#92294d }
    @media(max-width:600px) { .fields { grid-template-columns:1fr }.zone { align-items:flex-start }.actions { flex-direction:column }.actions button { width:100% } }
  `],
})
export class AdminDeliveryZonesPage {
  readonly language = inject(LanguageService);
  private readonly api = inject(CatalogService);
  readonly zones = signal<DeliveryZoneAdmin[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly form: DeliveryZoneAdminInput = { city: '', providerCost: 0, customerFee: 0, daysMin: 1, daysMax: 3, active: true };
  get t() { return copy[this.language.locale()]; }
  constructor() { this.load(); }
  load(): void { this.loading.set(true); this.api.adminDeliveryZones().subscribe({ next: (zones) => { this.zones.set(zones); this.loading.set(false); }, error: () => { this.error.set(this.t.error); this.loading.set(false); } }); }
  edit(zone: DeliveryZoneAdmin): void { this.editingId.set(zone.id); Object.assign(this.form, zone); this.message.set(''); this.error.set(''); }
  reset(): void { this.editingId.set(null); Object.assign(this.form, { city: '', providerCost: 0, customerFee: 0, daysMin: 1, daysMax: 3, active: true }); this.message.set(''); this.error.set(''); }
  save(): void {
    this.saving.set(true); this.message.set(''); this.error.set('');
    const request = this.editingId() === null ? this.api.createDeliveryZone(this.form) : this.api.updateDeliveryZone(this.editingId()!, this.form);
    request.subscribe({ next: () => { this.saving.set(false); this.reset(); this.message.set(this.t.ok); this.load(); }, error: (error: HttpErrorResponse) => { this.saving.set(false); this.error.set(error.error?.detail ?? this.t.error); } });
  }
  money(value: number): string { return `${new Intl.NumberFormat(this.language.locale() === 'fr' ? 'fr-MA' : 'en-US', { maximumFractionDigits: 0 }).format(value)} DH`; }
}
