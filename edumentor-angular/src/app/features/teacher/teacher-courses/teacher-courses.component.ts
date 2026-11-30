import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, getThumbnailUrl } from '../../../core/utils';
import { Course } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-teacher-courses',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './teacher-courses.component.html',
})
export class TeacherCoursesComponent implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly toast = inject(ToastService);

  readonly courses = signal<Course[]>([]);
  readonly loading = signal(true);
  searchQuery = '';

  readonly thumb = getThumbnailUrl;

  readonly filteredCourses = computed(() => {
    const q = this.searchQuery.trim().toLowerCase();
    const list = this.courses();
    return q ? list.filter((c) => c.title.toLowerCase().includes(q)) : list;
  });

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading.set(true);
    this.courseService.getMyCourses().subscribe({
      next: (data) => {
        this.courses.set(data ?? []);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load your courses');
        this.loading.set(false);
      },
    });
  }

  /** Backend returns a Status string ("Published"/"Draft"/...); React used a boolean isPublished. */
  isPublished(course: Course): boolean {
    const status = (course.status ?? '').toLowerCase();
    return status === 'published' || status === 'approved';
  }

  publish(course: Course): void {
    if (!confirm(`Publish "${course.title}"?`)) return;
    this.courseService.publishCourse(course.id).subscribe({
      next: () => {
        this.toast.showSuccess('Course published successfully!');
        this.loadCourses();
      },
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Publishing failed'),
    });
  }

  delete(course: Course): void {
    if (!confirm(`Are you sure you want to delete "${course.title}"? This cannot be undone.`)) return;
    this.courseService.deleteCourse(course.id).subscribe({
      next: () => {
        this.toast.showSuccess('Course deleted');
        this.loadCourses();
      },
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to delete course'),
    });
  }
}
