import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Category { id: number; name: string; }
export interface ProductSummary {
  id: number;
  title: string;
  brand: string;
  category: string;
  labelSize: string;
  color: string;
  price: number;
  previousPrice: number | null;
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
  primaryImageUrl: string | null;
  createdAt: string;
}
export interface ProductDetail extends ProductSummary {
  description: string;
  material: string;
  conditionRating: number;
  defectsText: string;
  measurements: Record<string, number>;
  images: string[];
}
export interface ProductPage { items: ProductSummary[]; page: number; size: number; totalItems: number; totalPages: number; }
export interface CatalogFilter {
  categoryId: number | null;
  size: string;
  color: string;
  brand: string;
  conditionRating: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  sort: 'newest' | 'price-asc' | 'price-desc';
  page: number;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  categories() { return this.http.get<Category[]>('/api/v1/categories'); }
  list(filter: CatalogFilter) {
    let params = new HttpParams().set('sort', filter.sort).set('page', filter.page).set('pageSize', 24);
    if (filter.categoryId !== null) params = params.set('categoryId', filter.categoryId);
    if (filter.size.trim()) params = params.set('size', filter.size.trim());
    if (filter.color.trim()) params = params.set('color', filter.color.trim());
    if (filter.brand.trim()) params = params.set('brand', filter.brand.trim());
    if (filter.conditionRating !== null) params = params.set('conditionRating', filter.conditionRating);
    if (filter.minPrice !== null) params = params.set('minPrice', filter.minPrice);
    if (filter.maxPrice !== null) params = params.set('maxPrice', filter.maxPrice);
    return this.http.get<ProductPage>('/api/v1/products', { params });
  }
  detail(id: number) { return this.http.get<ProductDetail>(`/api/v1/products/${id}`); }
}
