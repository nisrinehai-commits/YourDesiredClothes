import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface OrderRequest { productIds: number[]; city: string; address: string; addressComplement: string | null; cgvAccepted: boolean; }
export interface OrderResponse {
  orderNumber: string;
  status: string;
  fullName: string;
  phone: string;
  city: string;
  address: string;
  addressComplement: string | null;
  items: Array<{ title: string; brand: string; size: string; unitPrice: number }>;
  itemSubtotal: number;
  customerDeliveryFee: number;
  total: number;
  deliveryDaysMin: number;
  deliveryDaysMax: number;
  paymentMethod: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  create(request: OrderRequest): Observable<OrderResponse> { return this.http.post<OrderResponse>('/api/v1/orders', request); }
  get(orderNumber: string): Observable<OrderResponse> { return this.http.get<OrderResponse>(`/api/v1/orders/${encodeURIComponent(orderNumber)}`); }
  list(): Observable<OrderResponse[]> { return this.http.get<OrderResponse[]>('/api/v1/orders'); }
}
