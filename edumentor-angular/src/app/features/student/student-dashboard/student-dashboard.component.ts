import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { StudentService } from '../../../core/services/student.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate, getThumbnailUrl } from '../../../core/utils';
import { EnrolledCourse, StudentDashboardData } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [RouterLink, IconComponent],
  templateUrl: './student-dashboard.component.html',
})
export class StudentDashboardComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);

  protected readonly stats = signal<StudentDashboardData | null>(null);
  protected readonly courses = signal<EnrolledCourse[]>([]);
  protected readonly loading = signal(true);

  protected readonly formatDate = formatDate;

  ngOnInit(): void {
    forkJoin({
      courses: this.studentService.getMyCourses(),
      dashboard: this.studentService.getDashboardData(),
    }).subscribe({
      next: ({ courses, dashboard }) => {
        this.courses.set(courses ?? []);
        this.stats.set(dashboard);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load dashboard');
        this.loading.set(false);
      },
    });
  }

  protected thumbnail(course: EnrolledCourse): string {
    return getThumbnailUrl(course.thumbnailUrl);
  }

  protected averageScore(): number {
    return Math.round(this.stats()?.examResults.averageScore ?? 0);
  }
}
