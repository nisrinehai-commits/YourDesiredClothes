import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'ydc.favorite-product-ids';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  readonly productIds = signal<number[]>(this.read());
  has(id: number): boolean { return this.productIds().includes(id); }
  toggle(id: number): void {
    const current = this.productIds();
    this.write(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }
  remove(id: number): void { this.write(this.productIds().filter((item) => item !== id)); }
  private read(): number[] {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(ids) ? ids.filter((id): id is number => Number.isInteger(id) && id > 0) : [];
    } catch { return []; }
  }
  private write(ids: number[]): void { this.productIds.set(ids); localStorage.setItem(STORAGE_KEY, JSON.stringify(ids)); }
}
