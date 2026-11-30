import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { TeacherService } from '../../../core/services/teacher.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate } from '../../../core/utils';
import { Course, EnrolledStudentDto } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-teacher-students',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './teacher-students.component.html',
})
export class TeacherStudentsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly courseService = inject(CourseService);
  private readonly teacherService = inject(TeacherService);
  private readonly toast = inject(ToastService);

  readonly courseId = signal<number | null>(null);
  readonly courseTitle = signal('');
  readonly courses = signal<Course[]>([]);
  readonly students = signal<EnrolledStudentDto[]>([]);
  readonly loading = signal(true);

  readonly fmtDate = formatDate;

  searchTerm = '';
  filterStatus = 'all';
  selectedStudent: EnrolledStudentDto | null = null;

  readonly filteredStudents = computed(() => {
    let result = this.students();
    const term = this.searchTerm.trim().toLowerCase();
    if (term) {
      result = result.filter(
        (s) => s.fullName.toLowerCase().includes(term) || s.email.toLowerCase().includes(term),
      );
    }
    if (this.filterStatus !== 'all') {
      result = result.filter(
        (s) => s.status.toLowerCase() === this.filterStatus.toLowerCase(),
      );
    }
    return result;
  });

  ngOnInit(): void {
    const param = this.route.snapshot.paramMap.get('courseId');
    const id = param ? Number(param) : null;
    this.courseId.set(param && !Number.isNaN(id) ? id : null);
    if (this.courseId() !== null) {
      this.loadStudents(this.courseId() as number);
    } else {
      this.loadCourses();
    }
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

  loadStudents(courseId: number): void {
    this.loading.set(true);
    this.teacherService.getCourseStudents(courseId).subscribe({
      next: (data) => {
        this.students.set(data ?? []);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load students');
        this.loading.set(false);
      },
    });
    // Course title for the header (best effort; the students endpoint has none).
    this.courseService.getCourseById(courseId).subscribe({
      next: (c) => this.courseTitle.set(c.title),
      error: () => undefined,
    });
  }

  initial(name?: string): string {
    return name?.charAt(0)?.toUpperCase() ?? 'S';
  }

  /** The backend EnrolledStudentDto has no progress/exam fields, so the CSV
   *  exports only what the endpoint returns (React's progress/exam columns
   *  cannot be reproduced from this endpoint). */
  exportToCSV(): void {
    const headers = ['Student Name', 'Email', 'Enrolled Date', 'Status'];
    const rows = this.filteredStudents().map((s) => [
      `"${s.fullName.replace(/"/g, '""')}"`,
      `"${s.email.replace(/"/g, '""')}"`,
      new Date(s.enrollmentDate).toLocaleDateString(),
      s.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `students_${this.courseId() ?? 'all'}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
