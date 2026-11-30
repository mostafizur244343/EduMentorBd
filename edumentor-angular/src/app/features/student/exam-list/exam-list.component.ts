import { Component, inject, OnInit, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { ExamService } from '../../../core/services/exam.service';
import { StudentService } from '../../../core/services/student.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage } from '../../../core/utils';
import { Exam, ExamHistoryItem } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

interface AttemptStatus {
  label: string;
  classes: string;
  attemptId?: number;
}

@Component({
  selector: 'app-exam-list',
  standalone: true,
  imports: [NgClass, RouterLink, IconComponent],
  templateUrl: './exam-list.component.html',
})
export class ExamListComponent implements OnInit {
  private readonly examService = inject(ExamService);
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);

  protected readonly exams = signal<Exam[]>([]);
  protected readonly history = signal<ExamHistoryItem[]>([]);
  protected readonly loading = signal(true);

  ngOnInit(): void {
    this.loadData();
  }

  protected loadData(): void {
    this.loading.set(true);
    forkJoin({
      courses: this.studentService.getMyCourses(),
      history: this.examService.getHistory(),
      attempts: this.examService.getMyAttempts().pipe(catchError(() => of([] as ExamHistoryItem[]))),
    })
      .pipe(
        switchMap(({ courses, history, attempts }) => {
          // Merge history + my-attempts (same shape), deduped by attemptId.
          const merged = new Map<number, ExamHistoryItem>();
          [...(history ?? []), ...(attempts ?? [])].forEach((a) => merged.set(a.attemptId, a));
          this.history.set([...merged.values()]);
          if (!courses?.length) return of([] as Exam[]);
          return forkJoin(
            courses.map((course) =>
              this.examService.getExamsByCourse(course.courseId).pipe(
                catchError(() => of([] as Exam[])),
                switchMap((courseExams) =>
                  of(
                    (courseExams ?? []).map((exam) => ({
                      ...exam,
                      courseTitle: exam.courseTitle ?? course.courseTitle,
                    })),
                  ),
                ),
              ),
            ),
          ).pipe(switchMap((perCourse) => of(perCourse.flat())));
        }),
      )
      .subscribe({
        next: (exams) => {
          this.exams.set(exams ?? []);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.toast.showError(errorMessage(err) || 'Failed to load exams');
          this.loading.set(false);
        },
      });
  }

  protected getAttemptStatus(examId: number): AttemptStatus {
    const attempt = this.history().find((a) => a.examId === examId);
    if (!attempt) return { label: 'Pending', classes: 'text-amber-600 bg-amber-500/10' };
    return { label: 'Completed', classes: 'text-emerald-600 bg-emerald-500/10', attemptId: attempt.attemptId };
  }
}
