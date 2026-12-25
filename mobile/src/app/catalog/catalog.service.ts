import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Category { id: number; name: string; requiredMeasurements: string[]; }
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
export interface DropFeed { drop: { id: number; title: string; publicationAt: string } | null; products: ProductPage; }
export interface DropSummary { id: number; title: string; publicationAt: string; }
export interface DropAdmin { id: number; title: string; status: 'DRAFT' | 'PLANNED' | 'PUBLISHED'; publicationAt: string | null; productIds: number[]; }
export interface DropAdminInput { title: string; productIds: number[]; publicationAt: string | null; }
export interface PublicDeliveryZone { id: number; city: string; customerFee: number; daysMin: number; daysMax: number; }
export interface DeliveryZoneAdmin extends PublicDeliveryZone { providerCost: number; active: boolean; }
export interface DeliveryZoneAdminInput { city: string; providerCost: number; customerFee: number; daysMin: number; daysMax: number; active: boolean; }
export interface CatalogFilter {
  query: string;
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
export interface ProductAdminInput {
  categoryId: number;
  title: string;
  description: string;
  brand: string;
  labelSize: string;
  color: string;
  material: string;
  conditionRating: number;
  defectsText: string;
  measurements: Record<string, number>;
  price: number;
  previousPrice: number | null;
  priceFloor: number;
  status: 'DRAFT' | 'AVAILABLE';
  images: Array<{ url: string; type: 'FLAT' | 'DETAIL' | 'WORN' }>;
}
export type ProductAdmin = Omit<ProductAdminInput, 'status'> & { id: number; createdAt: string; status: ProductSummary['status'] | 'DRAFT' | 'ARCHIVED' };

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
    if (filter.query.trim()) params = params.set('query', filter.query.trim());
    return this.http.get<ProductPage>('/api/v1/products', { params });
  }
  detail(id: number) { return this.http.get<ProductDetail>(`/api/v1/products/${id}`); }
  adminProduct(id: number) { return this.http.get<ProductAdmin>(`/api/v1/admin/products/${id}`); }
  adminProducts() { return this.http.get<ProductAdmin[]>('/api/v1/admin/products'); }
  createProduct(product: ProductAdminInput) { return this.http.post<ProductAdmin>('/api/v1/admin/products', product); }
  updateProduct(id: number, product: ProductAdminInput) { return this.http.put<ProductAdmin>(`/api/v1/admin/products/${id}`, product); }
  archiveProduct(id: number) { return this.http.delete<void>(`/api/v1/admin/products/${id}`); }
  uploadImage(file: File) {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<{ url: string }>('/api/v1/admin/products/images', body);
  }
  latestDrop() { return this.http.get<DropFeed>('/api/v1/drops/latest/products'); }
  nextDrop() { return this.http.get<DropSummary | null>('/api/v1/drops/next'); }
  adminDrops() { return this.http.get<DropAdmin[]>('/api/v1/admin/drops'); }
  createDrop(drop: DropAdminInput) { return this.http.post<DropAdmin>('/api/v1/admin/drops', drop); }
  updateDrop(id: number, drop: DropAdminInput) { return this.http.put<DropAdmin>(`/api/v1/admin/drops/${id}`, drop); }
  publishDrop(id: number) { return this.http.post<DropAdmin>(`/api/v1/admin/drops/${id}/publish`, {}); }
  cancelDropSchedule(id: number) { return this.http.post<DropAdmin>(`/api/v1/admin/drops/${id}/cancel-schedule`, {}); }
  deliveryZones() { return this.http.get<PublicDeliveryZone[]>('/api/v1/delivery-zones'); }
  adminDeliveryZones() { return this.http.get<DeliveryZoneAdmin[]>('/api/v1/admin/delivery-zones'); }
  createDeliveryZone(zone: DeliveryZoneAdminInput) { return this.http.post<DeliveryZoneAdmin>('/api/v1/admin/delivery-zones', zone); }
  updateDeliveryZone(id: number, zone: DeliveryZoneAdminInput) { return this.http.put<DeliveryZoneAdmin>(`/api/v1/admin/delivery-zones/${id}`, zone); }
}
