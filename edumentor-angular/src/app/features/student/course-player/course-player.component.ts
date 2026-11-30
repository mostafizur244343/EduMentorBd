import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { forkJoin } from 'rxjs';
import { StudentService } from '../../../core/services/student.service';
import { ForumService } from '../../../core/services/forum.service';
import { ReviewService } from '../../../core/services/review.service';
import { CertificateService } from '../../../core/services/certificate.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate } from '../../../core/utils';
import { Certificate, CourseDetail, ForumQuestion, LessonResponseDto } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

interface LessonSection {
  id: number;
  title: string;
  lessons: LessonResponseDto[];
}

type Tab = 'desc' | 'res' | 'rev' | 'qa';

@Component({
  selector: 'app-course-player',
  standalone: true,
  imports: [NgClass, FormsModule, RouterLink, IconComponent],
  templateUrl: './course-player.component.html',
})
export class CoursePlayerComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly studentService = inject(StudentService);
  private readonly forumService = inject(ForumService);
  private readonly reviewService = inject(ReviewService);
  private readonly certificateService = inject(CertificateService);
  private readonly toast = inject(ToastService);
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly courseId = Number(this.route.snapshot.paramMap.get('id'));
  protected readonly course = signal<CourseDetail | null>(null);
  protected readonly sections = signal<LessonSection[]>([]);
  protected readonly currentLesson = signal<LessonResponseDto | null>(null);
  protected readonly completedIds = signal<Set<number>>(new Set());
  protected readonly loading = signal(true);
  protected readonly activeTab = signal<Tab>('desc');

  protected readonly questions = signal<ForumQuestion[]>([]);
  protected newQuestion = '';
  protected readonly asking = signal(false);
  protected readonly answerDrafts: Record<number, string> = {};
  protected readonly answering = signal<Record<number, boolean>>({});

  protected readonly certificates = signal<Certificate[]>([]);
  protected rating = 0;
  protected reviewComment = '';
  protected readonly submittingReview = signal(false);

  protected readonly formatDate = formatDate;

  protected readonly totalLessons = computed(() =>
    this.sections().reduce((acc, s) => acc + s.lessons.length, 0),
  );

  protected readonly progress = computed(() => {
    const total = this.totalLessons();
    if (total === 0) return 0;
    return Math.round((this.completedIds().size / total) * 100);
  });

  /** Questions for the current lesson. Backend has no lesson endpoint, so
   *  course questions are filtered client-side by lessonId when present;
   *  if no question carries a lessonId, all course questions are shown. */
  protected readonly lessonQuestions = computed(() => {
    const lesson = this.currentLesson();
    const all = this.questions();
    if (!lesson) return all;
    const hasLessonIds = all.some((q) => q.lessonId !== undefined && q.lessonId !== null);
    if (!hasLessonIds) return all;
    return all.filter((q) => q.lessonId === lesson.id);
  });

  ngOnInit(): void {
    this.loadAll();
    this.certificateService.getMyCertificates().subscribe({
      next: (certs) => this.certificates.set((certs ?? []).filter((c) => c.courseId === this.courseId)),
      error: () => this.certificates.set([]),
    });
  }

  protected loadAll(): void {
    this.loading.set(true);
    forkJoin({
      details: this.studentService.getCourseDetails(this.courseId),
      curriculum: this.studentService.getCourseCurriculum(this.courseId),
      progress: this.studentService.getCompletedLessons(this.courseId),
    }).subscribe({
      next: ({ details, curriculum, progress }) => {
        this.course.set(details);
        this.sections.set(this.groupLessons(details, curriculum ?? []));
        this.completedIds.set(new Set(progress ?? []));
        const first = this.sections()[0]?.lessons[0] ?? null;
        if (first) {
          this.currentLesson.set(first);
          this.loadQuestions();
        }
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load course content');
        this.loading.set(false);
      },
    });
  }

  /** getCourseCurriculum returns a flat LessonResponseDto[] (no sections),
   *  so group by sectionId, using the course detail's section titles. */
  private groupLessons(details: CourseDetail, lessons: LessonResponseDto[]): LessonSection[] {
    if (lessons.length === 0 && details.sections?.length) {
      return details.sections.map((s) => ({ id: s.id, title: s.title, lessons: s.lessons ?? [] }));
    }
    const bySection = new Map<number, LessonResponseDto[]>();
    const order: number[] = [];
    lessons.forEach((lesson) => {
      const key = lesson.sectionId ?? 0;
      if (!bySection.has(key)) {
        bySection.set(key, []);
        order.push(key);
      }
      bySection.get(key)!.push(lesson);
    });
    return order.map((key, idx) => {
      const section = details.sections?.find((s) => s.id === key);
      return {
        id: key,
        title: section?.title ?? (key === 0 ? 'All Lessons' : `Section ${idx + 1}`),
        lessons: bySection.get(key) ?? [],
      };
    });
  }

  protected selectLesson(lesson: LessonResponseDto): void {
    this.currentLesson.set(lesson);
    this.activeTab.set('desc');
    this.loadQuestions();
  }

  protected nextLesson(): void {
    const flat = this.sections().flatMap((s) => s.lessons);
    const current = this.currentLesson();
    if (!current) return;
    const idx = flat.findIndex((l) => l.id === current.id);
    if (idx >= 0 && idx < flat.length - 1) this.selectLesson(flat[idx + 1]);
  }

  protected isCompleted(lessonId: number): boolean {
    return this.completedIds().has(lessonId);
  }

  protected toggleComplete(lessonId: number): void {
    const currently = this.completedIds().has(lessonId);
    this.studentService.updateLessonProgress(lessonId, !currently).subscribe({
      next: () => {
        const nextSet = new Set(this.completedIds());
        if (currently) nextSet.delete(lessonId);
        else nextSet.add(lessonId);
        this.completedIds.set(nextSet);
        this.toast.showSuccess(currently ? 'Lesson marked incomplete' : 'Lesson completed!');
      },
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to update progress'),
    });
  }

  protected isYouTube(url: string): boolean {
    return /youtu\.?be/.test(url);
  }

  protected embedUrl(url: string): SafeResourceUrl {
    let embed = url;
    const watchMatch = url.match(/[?&]v=([^&]+)/);
    if (watchMatch) embed = `https://www.youtube.com/embed/${watchMatch[1]}`;
    else {
      const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
      if (shortMatch) embed = `https://www.youtube.com/embed/${shortMatch[1]}`;
      else embed = url.replace('watch?v=', 'embed/');
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(embed);
  }

  protected setTab(tab: Tab): void {
    this.activeTab.set(tab);
  }

  // ---- Forum Q&A ----
  protected loadQuestions(): void {
    this.forumService.getCourseQuestions(this.courseId).subscribe({
      next: (qs) => this.questions.set(qs ?? []),
      error: () => this.questions.set([]),
    });
  }

  protected askQuestion(): void {
    const lesson = this.currentLesson();
    const content = this.newQuestion.trim();
    if (!content || !lesson) return;
    this.asking.set(true);
    this.forumService.askQuestion({ courseId: this.courseId, lessonId: lesson.id, content }).subscribe({
      next: () => {
        this.newQuestion = '';
        this.toast.showSuccess('Question posted!');
        this.loadQuestions();
        this.asking.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to post question');
        this.asking.set(false);
      },
    });
  }

  protected postAnswer(questionId: number): void {
    const content = (this.answerDrafts[questionId] ?? '').trim();
    if (!content) return;
    this.answering.update((m) => ({ ...m, [questionId]: true }));
    this.forumService.postAnswer({ questionId, content }).subscribe({
      next: () => {
        this.answerDrafts[questionId] = '';
        this.toast.showSuccess('Answer posted!');
        this.loadQuestions();
        this.answering.update((m) => ({ ...m, [questionId]: false }));
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to post answer');
        this.answering.update((m) => ({ ...m, [questionId]: false }));
      },
    });
  }

  // ---- Reviews ----
  protected submitReview(): void {
    if (this.rating === 0) {
      this.toast.showError('Please select a rating');
      return;
    }
    this.submittingReview.set(true);
    this.reviewService
      .submitReview({ courseId: this.courseId, rating: this.rating, comment: this.reviewComment })
      .subscribe({
        next: () => {
          this.toast.showSuccess('Thank you for your review!');
          this.reviewComment = '';
          this.rating = 0;
          this.submittingReview.set(false);
        },
        error: (err: unknown) => {
          this.toast.showError(errorMessage(err) || 'Failed to submit review');
          this.submittingReview.set(false);
        },
      });
  }

  protected ratingLabel(): string {
    return ['Poor', 'Fair', 'Good', 'Great', 'Excellent'][this.rating - 1] ?? '';
  }
}
