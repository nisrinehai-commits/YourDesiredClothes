import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { CatalogService, DropAdmin } from '../catalog/catalog.service';
import { LanguageService } from '../shared/language.service';
import { AdminBottomNavComponent } from './admin-bottom-nav.component';

const copy = {
  fr: { title: 'Gestion des drops', add: 'Préparer un drop', back: 'Accueil', loading: 'Chargement…', empty: 'Aucun drop préparé.', error: 'Impossible de charger les drops.', retry: 'Réessayer', draft: 'Brouillon', planned: 'Planifié', published: 'Publié', edit: 'Modifier', publish: 'Publier maintenant', cancel: 'Annuler la planification', pieces: 'pièces' },
  en: { title: 'Manage drops', add: 'Prepare a drop', back: 'Home', loading: 'Loading…', empty: 'No drops have been prepared.', error: 'Could not load drops.', retry: 'Try again', draft: 'Draft', planned: 'Scheduled', published: 'Published', edit: 'Edit', publish: 'Publish now', cancel: 'Cancel schedule', pieces: 'pieces' },
} as const;

@Component({
  selector: 'app-admin-drops-page',
  imports: [IonContent, RouterLink, AdminBottomNavComponent],
  template: `
    <ion-content [fullscreen]="true"><main class="admin-shell"><header><a class="wordmark" routerLink="/home">YourDesired<span>Clothes</span></a><button class="lang" type="button" (click)="language.toggle()">{{ language.locale() === 'fr' ? 'EN' : 'FR' }}</button></header>
      <div class="page-heading"><div><p class="eyebrow">Administration</p><h1>{{ t.title }}</h1></div><a class="add" routerLink="/admin/drops/new">+ {{ t.add }}</a></div>
      @if (message()) { <p class="message" role="status">{{ message() }}</p> }
      @if (loading()) { <p class="state">{{ t.loading }}</p> } @else if (error()) { <div class="state"><p>{{ t.error }}</p><button type="button" (click)="load()">{{ t.retry }}</button></div> } @else if (drops().length === 0) { <p class="state">{{ t.empty }}</p> } @else { <section class="drop-list">@for (drop of drops(); track drop.id) {
        <article class="drop"><div class="drop-head"><div><h2>{{ drop.title }}</h2><p><span class="badge" [class.planned]="drop.status === 'PLANNED'" [class.published]="drop.status === 'PUBLISHED'">{{ status(drop) }}</span><span>{{ drop.productIds.length }} {{ t.pieces }}</span></p></div><a class="edit" [routerLink]="['/admin/drops', drop.id]">{{ t.edit }}</a></div>
          @if (drop.status === 'DRAFT') { <button class="action" type="button" (click)="publish(drop.id)">{{ t.publish }}</button> } @else if (drop.status === 'PLANNED') { <button class="action secondary" type="button" (click)="cancel(drop.id)">{{ t.cancel }}</button> }
        </article>
      }</section> }
    </main><app-admin-bottom-nav /></ion-content>
  `,
  styles: [`
    :host { --ink:#25152f;--pink:var(--ydc-pink);--line:var(--ydc-line);--muted:#776d7b;font-family:var(--ydc-body) }.admin-shell { width:min(100%,980px);min-height:100%;margin:auto;padding:0 1.25rem 3rem }header { min-height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(37,21,47,.08) }.wordmark { color:var(--ink);text-decoration:none;font-weight:850;font-size:1.2rem;letter-spacing:-.06em }.wordmark span { color:var(--pink) }.lang { width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:white;color:var(--ink);font-weight:800 }.page-heading { display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:2.2rem 0 1.3rem }.eyebrow { margin:0 0 .4rem;color:var(--muted);text-transform:uppercase;letter-spacing:.13em;font-size:.7rem;font-weight:800 }h1 { margin:0;color:var(--ink);font-size:clamp(2rem,5vw,3rem);letter-spacing:-.06em }.add,.edit { display:inline-block;padding:.75rem 1rem;border:0;border-radius:999px;background:var(--pink);color:white;text-decoration:none;font-size:.85rem;font-weight:800;cursor:pointer }.drop-list { display:grid;gap:.8rem }.drop { padding:1rem 1.1rem;border:1px solid var(--line);border-radius:1rem;background:white }.drop-head { display:flex;align-items:center;justify-content:space-between;gap:1rem }.drop h2 { margin:0;color:var(--ink);font-size:1.1rem }.drop p { display:flex;align-items:center;gap:.7rem;margin:.55rem 0 0;color:var(--muted);font-size:.82rem }.badge { padding:.35rem .6rem;border-radius:999px;background:#eee9ef;color:#675b6d;font-size:.7rem;font-weight:800 }.badge.planned { background:#fff0d9;color:#986016 }.badge.published { background:#e4f5ed;color:#26754d }.action { margin-top:.8rem;border:0;border-radius:999px;padding:.65rem .9rem;background:var(--pink);color:white;font-size:.8rem;font-weight:800;cursor:pointer }.action.secondary { background:#f3edf2;color:var(--ink) }.state,.message { margin:1.5rem 0;padding:1.3rem;border:1px dashed var(--line);border-radius:1rem;color:var(--muted);text-align:center }.state button { border:0;border-radius:999px;padding:.7rem 1rem;background:var(--pink);color:white;font-weight:800 }.message { border:0;background:#eef8f2;color:#26754d }
  `],
})
export class AdminDropsPage {
  readonly language = inject(LanguageService);
  private readonly api = inject(CatalogService);
  readonly drops = signal<DropAdmin[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly message = signal('');
  get t() { return copy[this.language.locale()]; }
  constructor() { this.load(); }
  load(): void { this.loading.set(true); this.error.set(false); this.api.adminDrops().subscribe({ next: (value) => { this.drops.set(value); this.loading.set(false); }, error: () => { this.error.set(true); this.loading.set(false); } }); }
  status(drop: DropAdmin): string { return drop.status === 'DRAFT' ? this.t.draft : drop.status === 'PLANNED' ? this.t.planned : this.t.published; }
  publish(id: number): void { this.api.publishDrop(id).subscribe({ next: () => this.load(), error: () => this.message.set(this.t.error) }); }
  cancel(id: number): void { this.api.cancelDropSchedule(id).subscribe({ next: () => this.load(), error: () => this.message.set(this.t.error) }); }
}
