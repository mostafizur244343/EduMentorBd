import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category, Course, CourseDetail, PublicStats } from '../models';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.base}/courses`);
  }

  getCourseById(id: number): Observable<CourseDetail> {
    return this.http.get<CourseDetail>(`${this.base}/courses/${id}`);
  }

  getPublicStats(): Observable<PublicStats> {
    return this.http.get<PublicStats>(`${this.base}/dashboard/public-stats`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.base}/courses/categories`);
  }

  getDepartments(): Observable<{ id: number; name: string }[]> {
    return this.http.get<{ id: number; name: string }[]>(`${this.base}/courses/departments`);
  }

  /** Teacher's own courses. */
  getMyCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.base}/courses/my-courses`);
  }

  /** All courses for admin approval management. */
  getAdminAll(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.base}/courses/admin-all`);
  }

  getPending(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.base}/courses/pending`);
  }

  createCourse(formData: FormData): Observable<Course> {
    return this.http.post<Course>(`${this.base}/courses`, formData);
  }

  updateCourse(id: number, formData: FormData): Observable<Course> {
    return this.http.put<Course>(`${this.base}/courses/${id}`, formData);
  }

  deleteCourse(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/courses/${id}`);
  }

  publishCourse(id: number): Observable<unknown> {
    return this.http.put(`${this.base}/courses/${id}/publish`, {});
  }

  approveCourse(id: number): Observable<unknown> {
    return this.http.post(`${this.base}/courses/${id}/approve`, {});
  }
}
