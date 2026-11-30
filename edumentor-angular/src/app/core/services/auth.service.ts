import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SendOtpResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  /** POST /auth/send-otp — body is a RAW JSON STRING, e.g. `"user@example.com"`. */
  sendOtp(identifier: string): Observable<SendOtpResponse> {
    return this.http.post<SendOtpResponse>(`${this.base}/auth/send-otp`, JSON.stringify(identifier), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  resetPassword(payload: { userId: string; otp: string; newPassword: string }): Observable<unknown> {
    return this.http.post(`${this.base}/auth/reset-password`, payload);
  }

  changePassword(payload: { currentPassword: string; newPassword: string }): Observable<unknown> {
    return this.http.post(`${this.base}/auth/change-password`, payload);
  }
}
