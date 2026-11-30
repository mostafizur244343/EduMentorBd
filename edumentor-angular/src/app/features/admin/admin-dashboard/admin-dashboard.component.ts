import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate, getThumbnailUrl } from '../../../core/utils';
import { AdminDashboardData } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

interface StatCard {
  label: string;
  value: string;
  icon: 'DollarSign' | 'Users' | 'BookOpen' | 'Award';
  iconBg: string;
  iconColor: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, IconComponent],
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);

  protected readonly data = signal<AdminDashboardData | null>(null);
  protected readonly isLoading = signal(true);

  /** Top courses by revenue, for the CSS bar chart (React used recharts AreaChart). */
  protected readonly topCoursesChart = computed(() => {
    const courses = this.data()?.topCourses ?? [];
    const max = Math.max(1, ...courses.slice(0, 6).map((c) => c.revenue));
    return courses.slice(0, 6).map((c) => ({
      ...c,
      heightPct: Math.max(6, Math.round((c.revenue / max) * 100)),
    }));
  });

  protected readonly stats = computed<StatCard[]>(() => {
    const s = this.data()?.platformStats;
    if (!s) return [];
    return [
      {
        label: 'Total Revenue',
        value: `৳${s.totalRevenue.toLocaleString()}`,
        icon: 'DollarSign',
        iconBg: 'bg-emerald-500/10',
        iconColor: 'text-emerald-600',
      },
      {
        label: 'Subscribers',
        value: s.totalUsers.toLocaleString(),
        icon: 'Users',
        iconBg: 'bg-indigo-500/10',
        iconColor: 'text-indigo-600',
      },
      {
        label: 'Active Courses',
        value: String(s.publishedCourses),
        icon: 'BookOpen',
        iconBg: 'bg-amber-500/10',
        iconColor: 'text-amber-600',
      },
      {
        label: 'Certifications',
        value: String(s.totalExams),
        icon: 'Award',
        iconBg: 'bg-purple-500/10',
        iconColor: 'text-purple-600',
      },
    ];
  });

  ngOnInit(): void {
    this.adminService.getDashboardData().subscribe({
      next: (data) => {
        this.data.set(data);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load dashboard data');
        this.isLoading.set(false);
      },
    });
  }

  protected thumbnail(url?: string): string {
    return getThumbnailUrl(url);
  }

  protected formatDate(value: string): string {
    return formatDate(value);
  }

  protected roleOf(user: { role?: string; roles?: string[] }): string {
    return user.role ?? user.roles?.[0] ?? 'Student';
  }

  protected initial(name: string): string {
    return (name?.[0] ?? 'U').toUpperCase();
  }
}
