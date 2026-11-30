import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Exam,
  ExamHistoryItem,
  ExamResultSummary,
  ExamReview,
  ExamSubmission,
} from '../models';

@Injectable({ providedIn: 'root' })
export class ExamService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getExamsByCourse(courseId: number): Observable<Exam[]> {
    return this.http.get<Exam[]>(`${this.base}/exams/course/${courseId}`);
  }

  getHistory(): Observable<ExamHistoryItem[]> {
    return this.http.get<ExamHistoryItem[]>(`${this.base}/exams/history`);
  }

  getExam(id: number): Observable<Exam> {
    return this.http.get<Exam>(`${this.base}/exams/${id}`);
  }

  submitExam(submission: ExamSubmission): Observable<unknown> {
    return this.http.post(`${this.base}/exams/submit`, submission);
  }

  getReview(attemptId: number): Observable<ExamReview> {
    return this.http.get<ExamReview>(`${this.base}/exams/review/${attemptId}`);
  }

  createExam(exam: unknown): Observable<Exam> {
    return this.http.post<Exam>(`${this.base}/exams`, exam);
  }

  updateExam(id: number, exam: unknown): Observable<unknown> {
    return this.http.put(`${this.base}/exams/${id}`, exam);
  }

  getCourseSubmissions(courseId: number): Observable<ExamResultSummary[]> {
    return this.http.get<ExamResultSummary[]>(`${this.base}/exams/${courseId}/submissions`);
  }

  getExamResults(examId: number): Observable<ExamResultSummary[]> {
    return this.http.get<ExamResultSummary[]>(`${this.base}/exams/${examId}/results`);
  }

  getMyAttempts(): Observable<ExamHistoryItem[]> {
    return this.http.get<ExamHistoryItem[]>(`${this.base}/exams/my-attempts`);
  }
}
