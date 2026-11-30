import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeacherService } from '../../../core/services/teacher.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate, getThumbnailUrl } from '../../../core/utils';
import { TeacherDashboardData } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

/** Backend CourseAnalyticsDto carries a few fields the shared model omits. */
interface CourseAnalyticsRow {
  courseId: number;
  courseTitle: string;
  thumbnailUrl?: string;
  enrolledStudents: number;
  revenue: number;
  averageProgress: number;
  createdAt: string;
  totalLessons?: number;
  totalExams?: number;
}

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [RouterLink, IconComponent],
  templateUrl: './teacher-dashboard.component.html',
})
export class TeacherDashboardComponent implements OnInit {
  private readonly teacherService = inject(TeacherService);
  private readonly toast = inject(ToastService);

  readonly data = signal<TeacherDashboardData | null>(null);
  readonly loading = signal(true);

  readonly thumb = getThumbnailUrl;
  readonly fmtDate = formatDate;
  readonly math = Math;

  /** Max monthly revenue, used to scale the breakdown bars. */
  readonly maxMonthlyRevenue = computed(() => {
    const rows = this.data()?.revenueData?.monthlyBreakdown ?? [];
    return rows.reduce((max, r) => Math.max(max, r.revenue), 0);
  });

  readonly analytics = computed<CourseAnalyticsRow[]>(() => {
    const rows = (this.data()?.courseAnalytics ?? []) as unknown as CourseAnalyticsRow[];
    return rows;
  });

  ngOnInit(): void {
    this.teacherService.getDashboardData().subscribe({
      next: (d) => {
        this.data.set(d);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load dashboard data');
        this.loading.set(false);
      },
    });
  }

  /** Backend TeacherInfoDto also carries `qualification`; the shared model omits it. */
  qualification(): string | undefined {
    return (this.data()?.teacherInfo as unknown as { qualification?: string } | undefined)
      ?.qualification;
  }
  initial(name?: string | null): string {
    return name?.charAt(0)?.toUpperCase() ?? 'T';
  }

  barWidth(revenue: number): number {
    const max = this.maxMonthlyRevenue();
    return max > 0 ? Math.round((revenue / max) * 100) : 0;
  }
}
