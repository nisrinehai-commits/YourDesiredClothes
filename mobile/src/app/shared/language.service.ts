import { Injectable, signal } from '@angular/core';

export type Locale = 'fr' | 'en';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly locale = signal<Locale>('fr');

  toggle(): void {
    this.locale.update((current) => (current === 'fr' ? 'en' : 'fr'));
  }
}

