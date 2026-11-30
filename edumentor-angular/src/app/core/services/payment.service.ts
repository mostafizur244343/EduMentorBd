import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * Payments controller — kept separate from OrderService for parity with the
 * backend's /payments endpoint. The purchase flow used by the Payment page
 * goes through OrderService.purchase (POST /order/purchase); use this service
 * only if a page needs the direct /payments endpoint.
 */
@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  createPayment(payload: { courseId: number; [key: string]: unknown }): Observable<unknown> {
    return this.http.post(`${this.base}/payments`, payload);
  }
}
