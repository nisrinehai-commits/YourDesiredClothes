import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { CatalogService, Category, ProductAdminInput } from '../catalog/catalog.service';
import { LanguageService } from '../shared/language.service';

const copy = {
  fr: { newTitle: 'Ajouter une pièce', editTitle: 'Modifier la pièce', intro: 'Renseigne les informations et les photos avant publication.', category: 'Catégorie', title: 'Titre', description: 'Description', brand: 'Marque', size: 'Taille d’étiquette', color: 'Couleur', material: 'Matière', condition: 'Note d’état sur 5', defects: 'Défauts ou « Aucun défaut signalé »', measurements: 'Mesures en cm', price: 'Prix (DH)', previous: 'Ancien prix (facultatif)', floor: 'Prix plancher (privé)', images: 'Photos (8 maximum)', upload: 'Ajouter une photo', imageType: 'Type de photo', flat: 'À plat', detail: 'Détail', worn: 'Portée (sur demande)', draft: 'Enregistrer en brouillon', publish: 'Publier la pièce', save: 'Enregistrer les modifications', arch: 'Archiver', uploading: 'Envoi de la photo…', saving: 'Enregistrement…', required: 'Choisis une catégorie.', ok: 'Pièce enregistrée.', back: 'Retour au catalogue', error: 'Enregistrement impossible. Vérifie les champs et réessaie.' },
  en: { newTitle: 'Add a piece', editTitle: 'Edit this piece', intro: 'Add the details and photos before publishing.', category: 'Category', title: 'Title', description: 'Description', brand: 'Brand', size: 'Label size', color: 'Color', material: 'Material', condition: 'Condition rating out of 5', defects: 'Flaws or “No flaws reported”', measurements: 'Measurements in cm', price: 'Price (DH)', previous: 'Previous price (optional)', floor: 'Floor price (private)', images: 'Photos (up to 8)', upload: 'Add a photo', imageType: 'Photo type', flat: 'Flat lay', detail: 'Detail', worn: 'Worn (on request)', draft: 'Save as draft', publish: 'Publish piece', save: 'Save changes', arch: 'Archive', uploading: 'Uploading photo…', saving: 'Saving…', required: 'Choose a category.', ok: 'Piece saved.', back: 'Back to catalogue', error: 'Could not save. Check the fields and try again.' },
} as const;

@Component({
  selector: 'app-admin-product-page',
  imports: [IonContent, FormsModule, RouterLink],
  template: `
    <ion-content [fullscreen]="true"><main class="admin-shell">
      <header><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><button type="button" class="lang" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header>
      <a class="back" routerLink="/admin/products">← {{ t.back }}</a>
      <form class="editor" (ngSubmit)="save()"><p class="eyebrow">Administration</p><h1>{{ editing ? t.editTitle : t.newTitle }}</h1><p class="intro">{{ t.intro }}</p>
        <div class="fields">
          <label>{{ t.category }}<select name="categoryId" required [(ngModel)]="form.categoryId" (ngModelChange)="onCategoryChange()"><option [ngValue]="0">—</option>@for (category of categories(); track category.id) { <option [ngValue]="category.id">{{ category.name }}</option> }</select></label>
          <label>{{ t.title }}<input name="title" required maxlength="180" [(ngModel)]="form.title"></label>
          <label class="wide">{{ t.description }}<textarea name="description" required rows="4" [(ngModel)]="form.description"></textarea></label>
          <label>{{ t.brand }}<input name="brand" required [(ngModel)]="form.brand"></label>
          <label>{{ t.size }}<input name="labelSize" required [(ngModel)]="form.labelSize"></label>
          <label>{{ t.color }}<input name="color" required [(ngModel)]="form.color"></label>
          <label>{{ t.material }}<input name="material" required [(ngModel)]="form.material"></label>
          <label>{{ t.condition }}<select name="conditionRating" required [(ngModel)]="form.conditionRating"><option [ngValue]="1">1</option><option [ngValue]="2">2</option><option [ngValue]="3">3</option><option [ngValue]="4">4</option><option [ngValue]="5">5</option></select></label>
          <label class="wide">{{ t.defects }}<textarea name="defectsText" required rows="2" [(ngModel)]="form.defectsText"></textarea></label>
          @if (requiredMeasurements().length > 0) { <fieldset class="wide"><legend>{{ t.measurements }}</legend><div class="measurements">@for (measurement of requiredMeasurements(); track measurement) { <label>{{ measurement }}<input type="number" min="0" step="0.1" [name]="'measure-' + measurement" [(ngModel)]="measurementValues[measurement]"></label> }</div></fieldset> }
          <label>{{ t.price }}<input name="price" type="number" min="0" step="1" required [(ngModel)]="form.price"></label>
          <label>{{ t.previous }}<input name="previousPrice" type="number" min="0" step="1" [(ngModel)]="form.previousPrice"></label>
          <label>{{ t.floor }}<input name="priceFloor" type="number" min="0" step="1" required [(ngModel)]="form.priceFloor"></label>
        </div>
        <section class="images"><h2>{{ t.images }}</h2><div class="image-controls"><label>{{ t.imageType }}<select name="newImageType" [(ngModel)]="newImageType"><option value="FLAT">{{ t.flat }}</option><option value="DETAIL">{{ t.detail }}</option><option value="WORN">{{ t.worn }}</option></select></label><label class="file-label">{{ t.upload }}<input type="file" accept="image/jpeg,image/png,image/webp" [disabled]="uploading() || form.images.length >= 8" (change)="upload($event)"></label></div>
          @if (form.images.length > 0) { <div class="image-list">@for (image of form.images; track image.url; let index = $index) { <article><img [src]="image.url" alt=""><span>{{ imageTypeLabel(image.type) }}</span><button type="button" (click)="removeImage(index)" [attr.aria-label]="language.locale() === 'fr' ? 'Retirer la photo' : 'Remove photo'">×</button></article> }</div> }
        </section>
        @if (notice()) { <p class="notice" role="status">{{ notice() }}</p> }@if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <footer><button type="button" class="secondary" [disabled]="saving()" (click)="save('DRAFT')">{{ t.draft }}</button><button type="button" class="primary" [disabled]="saving()" (click)="save('AVAILABLE')">{{ saving() ? t.saving : (editing ? t.save : t.publish) }}</button>@if (editing) { <button type="button" class="archive" [disabled]="saving()" (click)="archive()">{{ t.arch }}</button> }</footer>
      </form>
    </main></ion-content>
  `,
  styles: [`
    :host { --ink:#25152f;--pink:var(--ydc-pink);--line:var(--ydc-line);--muted:#776d7b;font-family:var(--ydc-body) }.admin-shell { width:min(100%,960px);min-height:100%;margin:auto;padding:0 1.25rem 3rem }header { min-height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(37,21,47,.08) }.wordmark { color:var(--ink);text-decoration:none;font-weight:850;font-size:1.2rem;letter-spacing:-.06em }.wordmark span { color:var(--pink) }.lang { width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:white;color:var(--ink);font-weight:800 }.back { display:inline-block;margin:1.4rem 0;color:var(--muted);text-decoration:none;font-size:.9rem;font-weight:700 }
    .editor { padding:clamp(1.2rem,4vw,2.2rem);border:1px solid var(--line);border-radius:1.4rem;background:white;box-shadow:0 12px 30px #3b2a4510 }.eyebrow { margin:0 0 .5rem;color:var(--muted);text-transform:uppercase;letter-spacing:.13em;font-size:.7rem;font-weight:800 }h1 { margin:0;color:var(--ink);font-size:clamp(2rem,5vw,3rem);letter-spacing:-.06em;line-height:1.05 }.intro { color:var(--muted);line-height:1.5 }.fields { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;margin-top:1.4rem }label { display:grid;gap:.4rem;color:var(--ink);font-size:.84rem;font-weight:700 }.wide { grid-column:1/-1 }input,select,textarea { box-sizing:border-box;width:100%;padding:.75rem .8rem;border:1px solid var(--line);border-radius:.7rem;background:white;color:var(--ink);font:inherit;font-weight:500 }textarea { resize:vertical }fieldset { min-width:0;margin:0;padding:1rem;border:1px solid var(--line);border-radius:.8rem }legend { padding:0 .3rem;color:var(--ink);font-size:.86rem;font-weight:750 }.measurements { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem }
    .images { margin-top:1.5rem;padding-top:1.2rem;border-top:1px solid var(--line) }.images h2 { margin:0 0 .9rem;color:var(--ink);font-size:1.1rem }.image-controls { display:flex;align-items:end;gap:1rem }.image-controls>label { flex:1 }.file-label { padding:.7rem .8rem;border:1px dashed var(--pink);border-radius:.7rem;color:var(--pink);cursor:pointer }.file-label input { padding:.4rem 0;border:0;color:var(--muted) }.image-list { display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:.7rem;margin-top:1rem }.image-list article { position:relative;aspect-ratio:1;overflow:hidden;border:1px solid var(--line);border-radius:.7rem;background:#f6f1f5 }.image-list img { width:100%;height:100%;object-fit:cover }.image-list span { position:absolute;left:.35rem;bottom:.35rem;padding:.3rem .45rem;border-radius:999px;background:#ffffffde;color:var(--ink);font-size:.65rem;font-weight:750 }.image-list button { position:absolute;right:.3rem;top:.3rem;width:28px;height:28px;border:0;border-radius:50%;background:#25152fce;color:white;font-size:1.2rem;cursor:pointer }
    .notice,.error { margin:1rem 0 0;padding:.8rem;border-radius:.7rem;background:#eef8f2;color:#26754d }.error { background:#fff0f3;color:#92294d }footer { display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.7rem;margin-top:1.5rem;padding-top:1.2rem;border-top:1px solid var(--line) }footer button { border:0;border-radius:999px;padding:.8rem 1rem;font:inherit;font-size:.85rem;font-weight:800;cursor:pointer }footer button:disabled { opacity:.6 }.primary { background:var(--pink);color:white }.secondary { background:#f3edf2;color:var(--ink) }.archive { margin-right:auto;background:#fff0f3;color:#92294d }
    @media(max-width:620px) { .fields { grid-template-columns:1fr }.wide { grid-column:auto }.image-controls { align-items:stretch;flex-direction:column }.measurements { grid-template-columns:1fr 1fr }footer { flex-direction:column }footer button { width:100% }.archive { margin-right:0 } }
  `],
})
export class AdminProductPage {
  readonly language = inject(LanguageService);
  private readonly api = inject(CatalogService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly categories = signal<Category[]>([]);
  readonly uploading = signal(false);
  readonly saving = signal(false);
  readonly notice = signal('');
  readonly error = signal('');
  readonly id = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly editing = this.id !== null;
  readonly measurementValues: Record<string, string> = {};
  newImageType: 'FLAT' | 'DETAIL' | 'WORN' = 'FLAT';
  readonly form: ProductAdminInput = { categoryId: 0, title: '', description: '', brand: '', labelSize: '', color: '', material: '', conditionRating: 3, defectsText: 'Aucun défaut signalé', measurements: {}, price: 0, previousPrice: null, priceFloor: 0, status: 'DRAFT', images: [] };
  get t() { return copy[this.language.locale()]; }

  constructor() {
    this.api.categories().subscribe({ next: (categories) => { this.categories.set(categories); if (this.editing) this.loadProduct(); }, error: () => this.error.set(this.t.error) });
  }
  requiredMeasurements(): string[] { return this.categories().find((category) => category.id === Number(this.form.categoryId))?.requiredMeasurements ?? []; }
  onCategoryChange(): void {
    const required = this.requiredMeasurements();
    for (const key of Object.keys(this.measurementValues)) if (!required.includes(key)) delete this.measurementValues[key];
    for (const key of required) this.measurementValues[key] ??= '';
  }
  upload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const imageType = this.newImageType;
    input.value = '';
    if (!file) return;
    this.uploading.set(true); this.error.set('');
    this.api.uploadImage(file).subscribe({
      next: ({ url }) => { this.form.images.push({ url, type: imageType }); this.uploading.set(false); },
      error: (error: HttpErrorResponse) => { this.error.set(error.error?.detail ?? this.t.error); this.uploading.set(false); },
    });
  }
  removeImage(index: number): void { this.form.images.splice(index, 1); }
  imageTypeLabel(type: 'FLAT' | 'DETAIL' | 'WORN'): string { return type === 'FLAT' ? this.t.flat : type === 'DETAIL' ? this.t.detail : this.t.worn; }
  save(status: 'DRAFT' | 'AVAILABLE' = 'DRAFT'): void {
    this.notice.set(''); this.error.set('');
    if (!this.form.categoryId) { this.error.set(this.t.required); return; }
    const measurements: Record<string, number> = {};
    for (const [key, value] of Object.entries(this.measurementValues)) if (value.trim()) measurements[key] = Number(value);
    const payload: ProductAdminInput = { ...this.form, status, measurements };
    this.saving.set(true);
    const request = this.id === null ? this.api.createProduct(payload) : this.api.updateProduct(this.id, payload);
    request.subscribe({
      next: (product) => { this.saving.set(false); if (this.id === null) void this.router.navigate(['/admin/products', product.id]); else this.notice.set(this.t.ok); },
      error: (error: HttpErrorResponse) => { this.error.set(error.error?.detail ?? this.t.error); this.saving.set(false); },
    });
  }
  archive(): void {
    if (this.id === null) return;
    this.saving.set(true);
    this.api.archiveProduct(this.id).subscribe({ next: () => { this.saving.set(false); void this.router.navigateByUrl('/admin/products'); }, error: (error: HttpErrorResponse) => { this.error.set(error.error?.detail ?? this.t.error); this.saving.set(false); } });
  }
  private loadProduct(): void {
    if (this.id === null) return;
    this.api.adminProduct(this.id).subscribe({
      next: (product) => {
        const { id: _id, createdAt: _createdAt, ...values } = product;
        Object.assign(this.form, values);
        for (const [key, value] of Object.entries(product.measurements ?? {})) this.measurementValues[key] = String(value);
      },
      error: (error: HttpErrorResponse) => this.error.set(error.error?.detail ?? this.t.error),
    });
  }
}
