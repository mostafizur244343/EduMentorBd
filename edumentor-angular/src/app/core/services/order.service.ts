import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateOrderDto, Order } from '../models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.base}/order/my-orders`);
  }

  /** Manual mobile-banking purchase (bKash/Nagad/Rocket). Admin approves, then enrollment is created. */
  purchase(payload: CreateOrderDto): Observable<unknown> {
    return this.http.post(`${this.base}/order/purchase`, payload);
  }
}
