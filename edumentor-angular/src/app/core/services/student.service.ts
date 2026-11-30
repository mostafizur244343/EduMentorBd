import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CourseDetail, EnrolledCourse, LessonResponseDto, StudentDashboardData, StudentProfile } from '../models';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getMyCourses(): Observable<EnrolledCourse[]> {
    return this.http.get<EnrolledCourse[]>(`${this.base}/enrollments/my-courses`);
  }

  getDashboardData(): Observable<StudentDashboardData> {
    return this.http.get<StudentDashboardData>(`${this.base}/dashboard/student`);
  }

  getCourseDetails(courseId: number): Observable<CourseDetail> {
    return this.http.get<CourseDetail>(`${this.base}/courses/${courseId}`);
  }

  getCourseCurriculum(courseId: number): Observable<LessonResponseDto[]> {
    return this.http.get<LessonResponseDto[]>(`${this.base}/courselearning/curriculum/${courseId}`);
  }

  getCompletedLessons(courseId: number): Observable<number[]> {
    return this.http.get<number[]>(`${this.base}/courselearning/progress/${courseId}`);
  }

  updateLessonProgress(lessonId: number, isCompleted: boolean): Observable<unknown> {
    return this.http.post(`${this.base}/courselearning/progress`, { lessonId, isCompleted });
  }

  enroll(courseId: number): Observable<unknown> {
    return this.http.post(`${this.base}/enrollments/enroll`, { courseId });
  }

  getProfile(): Observable<StudentProfile> {
    return this.http.get<StudentProfile>(`${this.base}/students/profile`);
  }

  updateProfile(profile: StudentProfile): Observable<unknown> {
    return this.http.put(`${this.base}/students/update-profile`, profile);
  }

  /** Alternate profile endpoints (Profile controller). */
  getProfileAlt(): Observable<StudentProfile> {
    return this.http.get<StudentProfile>(`${this.base}/profile/student`);
  }

  updateProfileAlt(profile: StudentProfile): Observable<unknown> {
    return this.http.put(`${this.base}/profile/student`, profile);
  }
}
