import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ExamService } from '../../../core/services/exam.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage } from '../../../core/utils';
import { Exam, ExamSubmission, QuestionResponse } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

/** Submit response shape is not typed by the core service (unknown) — the
 *  backend may return attemptId / id / score. */
interface SubmitResponse {
  attemptId?: number;
  id?: number;
  score?: number;
  totalMarks?: number;
  [key: string]: unknown;
}

@Component({
  selector: 'app-quiz-player',
  standalone: true,
  imports: [NgClass, IconComponent],
  templateUrl: './quiz-player.component.html',
})
export class QuizPlayerComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly examService = inject(ExamService);
  private readonly toast = inject(ToastService);

  protected readonly examId = Number(this.route.snapshot.paramMap.get('examId'));
  protected readonly exam = signal<Exam | null>(null);
  protected readonly currentIdx = signal(0);
  protected readonly answers = signal<Record<number, string>>({});
  protected readonly timeLeft = signal(0);
  protected readonly loading = signal(true);
  protected readonly submitting = signal(false);

  private startTime = new Date();
  private timer: ReturnType<typeof setInterval> | null = null;
  private submitted = false;

  protected readonly questions = computed<QuestionResponse[]>(() => this.exam()?.questions ?? []);
  protected readonly currentQuestion = computed<QuestionResponse | undefined>(
    () => this.questions()[this.currentIdx()],
  );

  ngOnInit(): void {
    this.examService.getExam(this.examId).subscribe({
      next: (data) => {
        this.exam.set(data);
        this.timeLeft.set((data.duration ?? 0) * 60);
        this.startTime = new Date();
        this.loading.set(false);
        this.startTimer();
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load exam. It might have already been attempted.');
        this.loading.set(false);
        void this.router.navigate(['/student/exams']);
      },
    });
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  private startTimer(): void {
    this.stopTimer();
    this.timer = setInterval(() => {
      if (this.submitting()) return;
      const next = this.timeLeft() - 1;
      if (next <= 0) {
        this.timeLeft.set(0);
        this.stopTimer();
        this.toast.showError('Time is up! Auto-submitting your exam...');
        void this.performSubmit();
        return;
      }
      this.timeLeft.set(next);
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  protected formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  protected selectAnswer(questionId: number, option: string): void {
    this.answers.update((a) => ({ ...a, [questionId]: option }));
  }

  protected goTo(index: number): void {
    if (index >= 0 && index < this.questions().length) this.currentIdx.set(index);
  }

  protected handleSubmit(): void {
    if (window.confirm('Are you sure you want to finish and submit your exam?')) {
      void this.performSubmit();
    }
  }

  private async performSubmit(): Promise<void> {
    if (this.submitted || this.submitting()) return;
    this.submitted = true;
    this.submitting.set(true);
    this.stopTimer();
    const submission: ExamSubmission = {
      examId: this.examId,
      startTime: this.startTime.toISOString(),
      answers: this.answers(),
    };
    this.examService.submitExam(submission).subscribe({
      next: (res: unknown) => {
        const data = (res ?? {}) as SubmitResponse;
        const attemptId = data.attemptId ?? data.id;
        const total = this.exam()?.totalMarks ?? 0;
        if (typeof data.score === 'number') {
          this.toast.showSuccess(`Exam submitted! Score: ${data.score}/${total}`);
        } else {
          this.toast.showSuccess('Exam submitted successfully!');
        }
        if (attemptId) {
          void this.router.navigate(['/student/exam-result', attemptId]);
        } else {
          void this.router.navigate(['/student/exams']);
        }
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to submit exam');
        this.submitted = false;
        this.submitting.set(false);
      },
    });
  }
}
