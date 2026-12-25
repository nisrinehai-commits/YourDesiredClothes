import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { CatalogService, DropAdmin, DropAdminInput, ProductAdmin } from '../catalog/catalog.service';
import { LanguageService } from '../shared/language.service';

const copy = {
  fr: { titleNew: 'Préparer un drop', titleEdit: 'Modifier le drop', intro: 'Choisis un nom, les pièces et le moment de publication.', title: 'Nom du drop', products: 'Pièces à inclure', schedule: 'Publier à la date choisie (heure du Maroc)', saveDraft: 'Enregistrer en brouillon', saveSchedule: 'Planifier le drop', save: 'Enregistrer', publish: 'Publier maintenant', cancel: 'Annuler la planification', back: 'Retour aux drops', loading: 'Chargement…', noProducts: 'Ajoute et publie des pièces avant de les inclure dans un drop.', error: 'Action impossible. Vérifie les informations puis réessaie.', ok: 'Drop enregistré.', draft: 'Brouillon', planned: 'Planifié', published: 'Publié', available: 'Disponible', reserved: 'Réservée', sold: 'Vendue' },
  en: { titleNew: 'Prepare a drop', titleEdit: 'Edit drop', intro: 'Choose a name, the pieces, and when to publish.', title: 'Drop name', products: 'Pieces to include', schedule: 'Publish at the selected time (Morocco time)', saveDraft: 'Save as draft', saveSchedule: 'Schedule drop', save: 'Save', publish: 'Publish now', cancel: 'Cancel schedule', back: 'Back to drops', loading: 'Loading…', noProducts: 'Add and publish pieces before including them in a drop.', error: 'Could not complete this action. Check the details and try again.', ok: 'Drop saved.', draft: 'Draft', planned: 'Scheduled', published: 'Published', available: 'Available', reserved: 'Reserved', sold: 'Sold' },
} as const;

@Component({
  selector: 'app-admin-drop-editor-page',
  imports: [IonContent, FormsModule, RouterLink],
  template: `
    <ion-content [fullscreen]="true"><main class="admin-shell"><header><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><button class="lang" type="button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header>
      <a class="back" routerLink="/admin/drops">← {{ t.back }}</a>
      @if (loading()) { <p class="state">{{ t.loading }}</p> } @else { <form class="editor" (ngSubmit)="save()"><p class="eyebrow">Administration</p><h1>{{ editing ? t.titleEdit : t.titleNew }}</h1><p class="intro">{{ t.intro }}</p>
        <label>{{ t.title }}<input name="title" required maxlength="160" [(ngModel)]="title"></label>
        <label>{{ t.products }} <span class="count">{{ selectedIds.size }} / {{ products().length }}</span></label>
        @if (selectableProducts().length === 0) { <p class="hint">{{ t.noProducts }}</p> } @else { <div class="product-picker">@for (product of selectableProducts(); track product.id) { <label class="product-choice"><input type="checkbox" [checked]="selectedIds.has(product.id)" (change)="toggleProduct(product.id, $event)"><span><b>{{ product.title }}</b><small>{{ product.brand }} · {{ product.labelSize }} · {{ status(product.status) }}</small></span></label> }</div> }
        @if (statusValue() !== 'PUBLISHED') { <label class="schedule"><span>{{ t.schedule }}</span><input type="datetime-local" name="publicationAt" [(ngModel)]="publicationAt"></label> }
        @if (notice()) { <p class="notice" role="status">{{ notice() }}</p> } @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <footer><button class="secondary" type="button" [disabled]="saving()" (click)="save('draft')">{{ t.saveDraft }}</button><button class="primary" type="button" [disabled]="saving()" (click)="save('schedule')">{{ saving() ? t.loading : (publicationAt ? t.saveSchedule : t.save) }}</button>@if (editing && statusValue() !== 'PUBLISHED') { <button class="publish" type="button" [disabled]="saving()" (click)="publishNow()">{{ t.publish }}</button> }@if (editing && statusValue() === 'PLANNED') { <button class="secondary" type="button" [disabled]="saving()" (click)="cancelSchedule()">{{ t.cancel }}</button> }</footer>
      </form> }
    </main></ion-content>
  `,
  styles: [`
    :host { --ink:#25152f;--pink:var(--ydc-pink);--line:var(--ydc-line);--muted:#776d7b;font-family:var(--ydc-body) }.admin-shell { width:min(100%,900px);min-height:100%;margin:auto;padding:0 1.25rem 3rem }header { min-height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(37,21,47,.08) }.wordmark { color:var(--ink);text-decoration:none;font-weight:850;font-size:1.2rem;letter-spacing:-.06em }.wordmark span { color:var(--pink) }.lang { width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:white;color:var(--ink);font-weight:800 }.back { display:inline-block;margin:1.4rem 0;color:var(--muted);text-decoration:none;font-size:.9rem;font-weight:700 }.editor { padding:clamp(1.2rem,4vw,2.2rem);border:1px solid var(--line);border-radius:1.4rem;background:white;box-shadow:0 12px 30px #3b2a4510 }.eyebrow { margin:0 0 .5rem;color:var(--muted);text-transform:uppercase;letter-spacing:.13em;font-size:.7rem;font-weight:800 }h1 { margin:0;color:var(--ink);font-size:clamp(2rem,5vw,3rem);letter-spacing:-.06em;line-height:1.05 }.intro { color:var(--muted);line-height:1.5 }label { display:grid;gap:.4rem;color:var(--ink);font-size:.84rem;font-weight:700 }input:not([type=checkbox]) { box-sizing:border-box;width:100%;padding:.8rem .85rem;border:1px solid var(--line);border-radius:.7rem;background:white;color:var(--ink);font:inherit;font-weight:500 }.count { color:var(--muted);font-size:.75rem;font-weight:500 }.product-picker { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem;max-height:360px;overflow:auto;margin:.6rem 0 1rem }.product-choice { display:flex;align-items:flex-start;gap:.65rem;padding:.7rem;border:1px solid var(--line);border-radius:.75rem;cursor:pointer }.product-choice input { margin:.2rem 0 0;accent-color:var(--pink) }.product-choice span { display:grid;gap:.25rem }.product-choice b { color:var(--ink);font-size:.83rem }.product-choice small { color:var(--muted);font-size:.7rem;font-weight:500 }.schedule { margin:1rem 0 }.hint { padding:1rem;border-radius:.7rem;background:#f7f3f6;color:var(--muted);font-size:.86rem }.notice,.error { margin:1rem 0 0;padding:.8rem;border-radius:.7rem;background:#eef8f2;color:#26754d }.error { background:#fff0f3;color:#92294d }footer { display:flex;flex-wrap:wrap;gap:.7rem;margin-top:1.4rem;padding-top:1.2rem;border-top:1px solid var(--line) }footer button { border:0;border-radius:999px;padding:.8rem 1rem;font:inherit;font-size:.83rem;font-weight:800;cursor:pointer }footer button:disabled { opacity:.6 }.primary,.publish { background:var(--pink);color:white }.secondary { background:#f3edf2;color:var(--ink) }
    @media(max-width:620px) { .product-picker { grid-template-columns:1fr }.schedule { margin-top:1rem }footer { flex-direction:column }footer button { width:100% } }
  `],
})
export class AdminDropEditorPage {
  readonly language = inject(LanguageService);
  private readonly api = inject(CatalogService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  readonly products = signal<ProductAdmin[]>([]);
  readonly selectedIds = new Set<number>();
  readonly id = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly editing = this.id !== null;
  title = '';
  publicationAt = '';
  private currentStatus: DropAdmin['status'] = 'DRAFT';
  get t() { return copy[this.language.locale()]; }

  constructor() {
    this.api.adminProducts().subscribe({ next: (products) => { this.products.set(products); if (this.editing) this.loadDrop(); else this.loading.set(false); }, error: () => { this.error.set(this.t.error); this.loading.set(false); } });
  }
  selectableProducts(): ProductAdmin[] { return this.products().filter((product) => product.status !== 'DRAFT' && product.status !== 'ARCHIVED' || this.selectedIds.has(product.id)); }
  statusValue(): DropAdmin['status'] { return this.currentStatus; }
  status(status: ProductAdmin['status']): string { return status === 'AVAILABLE' ? this.t.available : status === 'RESERVED' ? this.t.reserved : status === 'SOLD' ? this.t.sold : status === 'DRAFT' ? this.t.draft : status; }
  toggleProduct(id: number, event: Event): void { (event.target as HTMLInputElement).checked ? this.selectedIds.add(id) : this.selectedIds.delete(id); }
  save(mode: 'draft' | 'schedule' = 'schedule'): void {
    this.error.set(''); this.notice.set(''); this.saving.set(true);
    const input: DropAdminInput = { title: this.title, productIds: [...this.selectedIds], publicationAt: mode === 'schedule' && this.publicationAt ? this.publicationAt : null };
    const request = this.id === null ? this.api.createDrop(input) : this.api.updateDrop(this.id, input);
    request.subscribe({ next: (drop) => { this.saving.set(false); if (this.id === null) void this.router.navigate(['/admin/drops', drop.id]); else { this.currentStatus = drop.status; this.notice.set(this.t.ok); } }, error: (error: HttpErrorResponse) => { this.error.set(error.error?.detail ?? this.t.error); this.saving.set(false); } });
  }
  publishNow(): void { if (this.id === null) return; this.saving.set(true); this.api.publishDrop(this.id).subscribe({ next: (drop) => { this.currentStatus = drop.status; this.publicationAt = ''; this.saving.set(false); }, error: (error: HttpErrorResponse) => { this.error.set(error.error?.detail ?? this.t.error); this.saving.set(false); } }); }
  cancelSchedule(): void { if (this.id === null) return; this.saving.set(true); this.api.cancelDropSchedule(this.id).subscribe({ next: (drop) => { this.currentStatus = drop.status; this.publicationAt = ''; this.saving.set(false); this.notice.set(this.t.ok); }, error: (error: HttpErrorResponse) => { this.error.set(error.error?.detail ?? this.t.error); this.saving.set(false); } }); }

  private loadDrop(): void {
    this.api.adminDrops().subscribe({ next: (drops) => {
      const drop = drops.find((item) => item.id === this.id);
      if (!drop) { this.error.set(this.t.error); this.loading.set(false); return; }
      this.title = drop.title; this.currentStatus = drop.status; drop.productIds.forEach((id) => this.selectedIds.add(id));
      if (drop.publicationAt && drop.status === 'PLANNED') this.publicationAt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(drop.publicationAt)).replace(' ', 'T');
      this.loading.set(false);
    }, error: () => { this.error.set(this.t.error); this.loading.set(false); } });
  }
}
