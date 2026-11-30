import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Review, ReviewSubmitDto } from '../models';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  submitReview(review: ReviewSubmitDto): Observable<unknown> {
    return this.http.post(`${this.base}/review/submit`, review);
  }

  getCourseReviews(courseId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.base}/review/course/${courseId}`);
  }
}
