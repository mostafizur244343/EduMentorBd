import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EnrolledStudentDto, TeacherDashboardData, TeacherProfile } from '../models';

@Injectable({ providedIn: 'root' })
export class TeacherService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getDashboardData(): Observable<TeacherDashboardData> {
    return this.http.get<TeacherDashboardData>(`${this.base}/teacherdashboard`);
  }

  getCourseStudents(courseId: number): Observable<EnrolledStudentDto[]> {
    return this.http.get<EnrolledStudentDto[]>(`${this.base}/enrollments/course/${courseId}/students`);
  }

  getProfile(): Observable<TeacherProfile> {
    return this.http.get<TeacherProfile>(`${this.base}/profile/teacher`);
  }

  updateProfile(profile: TeacherProfile): Observable<unknown> {
    return this.http.put(`${this.base}/profile/teacher`, profile);
  }

  createSection(section: { courseId: number; title: string; orderIndex: number }): Observable<unknown> {
    return this.http.post(`${this.base}/coursecontent/section`, section);
  }

  updateSection(id: number, payload: { title: string; orderIndex: number }): Observable<unknown> {
    return this.http.put(`${this.base}/coursecontent/section/${id}`, payload);
  }

  deleteSection(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/coursecontent/section/${id}`);
  }

  getLessons(courseId: number): Observable<unknown[]> {
    return this.http.get<unknown[]>(`${this.base}/coursecontent/lessons/course/${courseId}`);
  }

  addLesson(lesson: unknown): Observable<unknown> {
    return this.http.post(`${this.base}/coursecontent/lesson`, lesson);
  }

  updateLesson(id: number, lesson: unknown): Observable<unknown> {
    return this.http.put(`${this.base}/coursecontent/lesson/${id}`, lesson);
  }

  deleteLesson(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/coursecontent/lesson/${id}`);
  }
}
