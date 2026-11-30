import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { CourseService } from '../../../core/services/course.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, getThumbnailUrl } from '../../../core/utils';
import { Course } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

type StatusFilter = 'All' | 'Pending' | 'Published';

@Component({
  selector: 'app-course-approvals',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './course-approvals.component.html',
})
export class CourseApprovalsComponent implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly toast = inject(ToastService);

  protected readonly courses = signal<Course[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<StatusFilter>('All');

  protected readonly statusFilters: StatusFilter[] = ['All', 'Pending', 'Published'];

  protected readonly filteredCourses = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.courses().filter((c) => {
      const matchesSearch =
        !term ||
        c.title.toLowerCase().includes(term) ||
        (c.code ?? '').toLowerCase().includes(term);
      const published = c.status === 'Published' || c.status === 'Approved';
      const matchesStatus =
        filter === 'All' || (filter === 'Published' ? published : !published);
      return matchesSearch && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.loadCourses();
  }

  protected loadCourses(): void {
    this.isLoading.set(true);
    this.pendingOrAll().subscribe({
      next: (courses) => {
        this.courses.set(courses ?? []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load courses');
        this.isLoading.set(false);
      },
    });
  }

  /**
   * Courses needing approval: prefer GET /courses/pending; when it returns
   * nothing (or fails), fall back to GET /courses/admin-all filtered
   * client-side to non-approved statuses.
   */
  private pendingOrAll(): Observable<Course[]> {
    const fallback = (): Observable<Course[]> =>
      this.courseService.getAdminAll().pipe(
        map((all) =>
          (all ?? []).filter((c) => c.status !== 'Published' && c.status !== 'Approved'),
        ),
        catchError(() => of([])),
      );
    return this.courseService.getPending().pipe(
      switchMap((pending) =>
        pending && pending.length > 0 ? of(pending) : fallback(),
      ),
      catchError(() => fallback()),
    );
  }

  protected handleApprove(id: number): void {
    this.courseService.approveCourse(id).subscribe({
      next: () => {
        this.toast.showSuccess('Course published successfully!');
        this.loadCourses();
      },
      error: (err: unknown) =>
        this.toast.showError(errorMessage(err) || 'Failed to approve course'),
    });
  }

  protected handleDelete(id: number): void {
    if (!window.confirm('Are you sure you want to delete this course permanently?')) return;
    this.courseService.deleteCourse(id).subscribe({
      next: () => {
        this.toast.showSuccess('Course deleted');
        this.loadCourses();
      },
      error: (err: unknown) =>
        this.toast.showError(errorMessage(err) || 'Failed to delete course'),
    });
  }

  protected isPublished(course: Course): boolean {
    return course.status === 'Published' || course.status === 'Approved';
  }

  protected thumbnail(course: Course): string {
    return getThumbnailUrl(course.thumbnailUrl || course.thumbnail);
  }

  protected initial(name: string): string {
    return (name?.[0] ?? 'U').toUpperCase();
  }
}
