import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'ydc.cart-product-ids';

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly productIds = signal<number[]>(this.read());

  add(productId: number): boolean {
    if (this.productIds().includes(productId)) return false;
    const next = [...this.productIds(), productId];
    this.write(next);
    return true;
  }

  remove(productId: number): void { this.write(this.productIds().filter((id) => id !== productId)); }
  clear(): void { this.write([]); }

  private read(): number[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(parsed) ? parsed.filter((id): id is number => Number.isInteger(id) && id > 0) : [];
    } catch { return []; }
  }
  private write(ids: number[]): void { this.productIds.set(ids); localStorage.setItem(STORAGE_KEY, JSON.stringify(ids)); }
}
