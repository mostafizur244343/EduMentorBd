import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AdminService } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage } from '../../../core/utils';
import { CourseRevenueBreakdown, RevenueChartPoint, RevenueStats } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

interface SummaryCard {
  label: string;
  value: string;
  sub: string;
  icon: 'DollarSign' | 'TrendingUp' | 'BarChart3' | 'Calendar';
  iconBg: string;
  iconColor: string;
}

@Component({
  selector: 'app-admin-revenue',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './admin-revenue.component.html',
})
export class AdminRevenueComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);

  protected readonly stats = signal<RevenueStats | null>(null);
  protected readonly chartData = signal<RevenueChartPoint[]>([]);
  protected readonly breakdown = signal<CourseRevenueBreakdown[]>([]);
  protected readonly isLoading = signal(true);

  /** CSS bar chart data (React used recharts BarChart; no chart lib here). */
  protected readonly chartBars = computed(() => {
    const points = this.chartData();
    const max = Math.max(1, ...points.map((p) => this.pointValue(p)));
    return points.map((p) => ({
      label: this.pointLabel(p),
      value: this.pointValue(p),
      heightPct: Math.max(4, Math.round((this.pointValue(p) / max) * 100)),
    }));
  });

  protected readonly summaryCards = computed<SummaryCard[]>(() => {
    const s = this.stats();
    const money = (v: unknown): string =>
      typeof v === 'number' ? `৳${v.toLocaleString()}` : '৳0';
    return [
      {
        label: 'Total Revenue',
        value: money(s?.totalRevenue),
        sub: 'Lifetime Earnings',
        icon: 'DollarSign',
        iconBg: 'bg-emerald-500/10',
        iconColor: 'text-emerald-600',
      },
      {
        label: 'Monthly Revenue',
        value: money(s?.monthlyRevenue),
        sub: 'Last 30 Days',
        icon: 'TrendingUp',
        iconBg: 'bg-indigo-500/10',
        iconColor: 'text-indigo-600',
      },
      {
        label: 'Total Sales',
        value: String(s?.totalOrders ?? 0),
        sub: 'Verified Enrollments',
        icon: 'BarChart3',
        iconBg: 'bg-amber-500/10',
        iconColor: 'text-amber-600',
      },
      {
        label: 'Pending Volume',
        value: String(this.statNumber(s, 'pendingOrders')),
        sub: 'Available for approval',
        icon: 'Calendar',
        iconBg: 'bg-purple-500/10',
        iconColor: 'text-purple-600',
      },
    ];
  });

  ngOnInit(): void {
    this.loadData();
  }

  protected loadData(): void {
    this.isLoading.set(true);
    forkJoin({
      stats: this.adminService.getRevenueStats(),
      chart: this.adminService.getRevenueChartData(),
      breakdown: this.adminService.getCourseRevenueBreakdown(),
    }).subscribe({
      next: ({ stats, chart, breakdown }) => {
        this.stats.set(stats ?? null);
        this.chartData.set(chart ?? []);
        this.breakdown.set(breakdown ?? []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load revenue analytics');
        this.isLoading.set(false);
      },
    });
  }

  /** RevenueStats carries extra fields (e.g. pendingOrders) via its index signature. */
  protected statNumber(stats: RevenueStats | null, key: string): number {
    const v = stats?.[key];
    return typeof v === 'number' ? v : 0;
  }

  protected pointLabel(p: RevenueChartPoint): string {
    return p.month ?? p.label ?? '';
  }

  protected pointValue(p: RevenueChartPoint): number {
    return p.revenue ?? p.total ?? 0;
  }

  protected breakdownTitle(b: CourseRevenueBreakdown): string {
    return b.courseTitle ?? b.title ?? 'Untitled course';
  }

  protected breakdownRevenue(b: CourseRevenueBreakdown): number {
    return b.revenue ?? b.totalRevenue ?? 0;
  }

  protected sharePct(b: CourseRevenueBreakdown): number {
    const total = this.stats()?.totalRevenue ?? 0;
    if (!total) return 0;
    return Math.min(100, Math.round((this.breakdownRevenue(b) / total) * 100));
  }
}
