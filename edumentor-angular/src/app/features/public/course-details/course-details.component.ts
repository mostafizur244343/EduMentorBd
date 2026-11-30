import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../../core/services/course.service';
import { ReviewService } from '../../../core/services/review.service';
import { AuthService } from '../../../core/auth.service';
import { ToastService } from '../../../core/toast.service';
import { CourseDetail, LessonResponseDto, Review, SectionDto } from '../../../core/models';
import { errorMessage, formatDate, getThumbnailUrl } from '../../../core/utils';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-course-details',
  standalone: true,
  imports: [RouterLink, FormsModule, IconComponent],
  templateUrl: './course-details.component.html',
})
export class CourseDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly courseService = inject(CourseService);
  private readonly reviewService = inject(ReviewService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  protected readonly course = signal<CourseDetail | null>(null);
  protected readonly reviews = signal<Review[]>([]);
  protected readonly loading = signal(true);
  protected readonly showEnrollModal = signal(false);
  protected readonly agreedToTerms = signal(false);

  protected courseId = 0;
  protected reviewRating = 5;
  protected reviewComment = '';
  protected submittingReview = false;

  protected readonly features: string[] = [
    'Full Syllabus Coverage',
    'Live Interactive Classes',
    'PDF Lecture Notes',
    'Chapter-wise Exams',
    'Solve Classes',
  ];

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.courseId = id;
    if (!id) {
      this.loading.set(false);
      return;
    }
    this.courseService.getCourseById(id).subscribe({
      next: (data) => {
        this.course.set(data);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load course details');
        this.course.set(null);
        this.loading.set(false);
      },
    });
    this.loadReviews();
  }

  protected loadReviews(): void {
    if (!this.courseId) return;
    this.reviewService.getCourseReviews(this.courseId).subscribe({
      next: (data) => this.reviews.set(Array.isArray(data) ? data : []),
      error: () => this.reviews.set([]),
    });
  }

  protected thumbnail(): string {
    const c = this.course();
    return getThumbnailUrl(c?.thumbnailUrl || c?.thumbnail);
  }

  /** Sections from the backend; falls back to a single section built from the flat lesson list. */
  protected sections(): SectionDto[] {
    const c = this.course();
    if (!c) return [];
    if (c.sections && c.sections.length > 0) return c.sections;
    if (c.lessons && c.lessons.length > 0) {
      return [{ id: 0, title: 'Course Content', orderIndex: 0, lessons: c.lessons }];
    }
    return [];
  }

  protected totalLessons(): number {
    const c = this.course();
    if (!c) return 0;
    if (c.totalLessons) return c.totalLessons;
    return this.sections().reduce((sum, s) => sum + (s.lessons?.length ?? 0), 0);
  }

  protected instructors(): { fullName: string }[] {
    const c = this.course();
    if (!c) return [];
    if (c.teachers && c.teachers.length > 0) return c.teachers;
    return [{ fullName: c.teacherName || 'Senior Mentor' }];
  }

  protected formatDate(value?: string | null): string {
    return formatDate(value);
  }

  protected lessonDuration(lesson: LessonResponseDto): string {
    return lesson.duration ? `${lesson.duration} min` : '';
  }

  protected handleEnrollClick(): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.showError('Please login to enroll');
      void this.router.navigate(['/login']);
      return;
    }
    if (!this.auth.hasRole('Student')) {
      this.toast.showError('Only students can enroll in a course.');
      return;
    }
    this.showEnrollModal.set(true);
  }

  protected handleProceedToPayment(): void {
    this.showEnrollModal.set(false);
    void this.router.navigate(['/student/payment', this.courseId]);
  }

  protected closeEnrollModal(): void {
    this.showEnrollModal.set(false);
  }

  protected submitReview(): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.showError('Please login to write a review');
      void this.router.navigate(['/login']);
      return;
    }
    if (!this.reviewComment.trim()) {
      this.toast.showError('Please write a comment for your review.');
      return;
    }
    this.submittingReview = true;
    this.reviewService
      .submitReview({ courseId: this.courseId, rating: this.reviewRating, comment: this.reviewComment })
      .subscribe({
        next: () => {
          this.toast.showSuccess('Review submitted successfully!');
          this.reviewComment = '';
          this.reviewRating = 5;
          this.submittingReview = false;
          this.loadReviews();
        },
        error: (err: unknown) => {
          this.toast.showError(errorMessage(err));
          this.submittingReview = false;
        },
      });
  }
}
