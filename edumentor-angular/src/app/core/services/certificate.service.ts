import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Certificate, CertificateVerifyResult } from '../models';

@Injectable({ providedIn: 'root' })
export class CertificateService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  /** NOTE: React called /certificates/my (wrong) — the backend path is /certificates/my-certificates. */
  getMyCertificates(): Observable<Certificate[]> {
    return this.http.get<Certificate[]>(`${this.base}/certificates/my-certificates`);
  }

  getCertificate(id: number): Observable<Certificate> {
    return this.http.get<Certificate>(`${this.base}/certificates/${id}`);
  }

  /** NOTE: React called /certificate/verify/{id} (singular, wrong) — backend is /certificates/verify/{token}. */
  verify(token: string): Observable<CertificateVerifyResult> {
    return this.http.get<CertificateVerifyResult>(`${this.base}/certificates/verify/${token}`);
  }
}
