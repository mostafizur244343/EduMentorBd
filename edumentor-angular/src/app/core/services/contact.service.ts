import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ContactMessage } from '../models';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  sendMessage(data: { name: string; email: string; subject?: string; message: string }): Observable<unknown> {
    return this.http.post(`${this.base}/contact/send`, data);
  }

  getMessages(): Observable<ContactMessage[]> {
    return this.http.get<ContactMessage[]>(`${this.base}/contact`);
  }

  markAsRead(id: number): Observable<unknown> {
    return this.http.put(`${this.base}/contact/${id}/read`, {});
  }

  deleteMessage(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/contact/${id}`);
  }
}
