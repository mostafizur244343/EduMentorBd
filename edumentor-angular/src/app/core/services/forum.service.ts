import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ForumQuestion } from '../models';

@Injectable({ providedIn: 'root' })
export class ForumService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  /**
   * NOTE: React called /forum/lesson/{lessonId}?courseId= (does not exist).
   * The backend only exposes /forum/course/{courseId} — filter by lessonId client-side.
   */
  getCourseQuestions(courseId: number): Observable<ForumQuestion[]> {
    return this.http.get<ForumQuestion[]>(`${this.base}/forum/course/${courseId}`);
  }

  askQuestion(dto: { courseId: number; lessonId: number; content: string }): Observable<unknown> {
    return this.http.post(`${this.base}/forum/ask`, dto);
  }

  postAnswer(dto: { questionId: number; content: string }): Observable<unknown> {
    return this.http.post(`${this.base}/forum/answer`, dto);
  }
}
