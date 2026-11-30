import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdminDashboardData,
  CourseRevenueBreakdown,
  Order,
  RecentUser,
  RevenueChartPoint,
  RevenueStats,
} from '../models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getDashboardData(): Observable<AdminDashboardData> {
    return this.http.get<AdminDashboardData>(`${this.base}/dashboard/admin`);
  }

  getStudents(): Observable<RecentUser[]> {
    return this.http.get<RecentUser[]>(`${this.base}/adminusers/students`);
  }

  getTeachers(): Observable<RecentUser[]> {
    return this.http.get<RecentUser[]>(`${this.base}/adminusers/teachers`);
  }

  getStaffUsers(): Observable<RecentUser[]> {
    return this.http.get<RecentUser[]>(`${this.base}/adminusers/staff`);
  }

  toggleUserStatus(userId: string): Observable<unknown> {
    return this.http.post(`${this.base}/adminusers/toggle-status/${userId}`, {});
  }

  verifyTeacher(teacherId: string): Observable<unknown> {
    return this.http.post(`${this.base}/adminusers/verify-teacher/${teacherId}`, {});
  }

  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.base}/order/all`);
  }

  approveOrder(orderId: number, isApproved: boolean, statusReason?: string): Observable<unknown> {
    return this.http.post(`${this.base}/order/approve`, { orderId, isApproved, statusReason });
  }

  getRevenueStats(): Observable<RevenueStats> {
    return this.http.get<RevenueStats>(`${this.base}/revenue/stats`);
  }

  getRevenueChartData(): Observable<RevenueChartPoint[]> {
    return this.http.get<RevenueChartPoint[]>(`${this.base}/revenue/chart-data`);
  }

  getCourseRevenueBreakdown(): Observable<CourseRevenueBreakdown[]> {
    return this.http.get<CourseRevenueBreakdown[]>(`${this.base}/revenue/course-breakdown`);
  }
}
