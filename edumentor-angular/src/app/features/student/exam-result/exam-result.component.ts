import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ExamService } from '../../../core/services/exam.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate } from '../../../core/utils';
import { ExamReview } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-exam-result',
  standalone: true,
  imports: [NgClass, RouterLink, IconComponent],
  templateUrl: './exam-result.component.html',
})
export class ExamResultComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly examService = inject(ExamService);
  private readonly toast = inject(ToastService);

  protected readonly attemptId = Number(this.route.snapshot.paramMap.get('attemptId'));
  protected readonly data = signal<ExamReview | null>(null);
  protected readonly loading = signal(true);

  protected readonly formatDate = formatDate;

  protected readonly percentage = computed(() => {
    const d = this.data();
    if (!d || !d.totalScore) return 0;
    return Math.round((d.obtainedScore / d.totalScore) * 100);
  });

  protected readonly isPassed = computed(() => this.percentage() >= 40);

  ngOnInit(): void {
    this.examService.getReview(this.attemptId).subscribe({
      next: (result) => {
        this.data.set(result);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load exam results');
        this.loading.set(false);
      },
    });
  }
}
