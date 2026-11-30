import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { StudentService } from '../../../core/services/student.service';
import { CertificateService } from '../../../core/services/certificate.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, getThumbnailUrl } from '../../../core/utils';
import { Certificate, EnrolledCourse } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-my-courses',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './my-courses.component.html',
})
export class MyCoursesComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly certificateService = inject(CertificateService);
  private readonly toast = inject(ToastService);

  protected readonly courses = signal<EnrolledCourse[]>([]);
  protected readonly certs = signal<Record<number, Certificate>>({});
  protected readonly loading = signal(true);
  protected searchTerm = '';

  ngOnInit(): void {
    forkJoin({
      courses: this.studentService.getMyCourses(),
      certs: this.certificateService.getMyCertificates(),
    }).subscribe({
      next: ({ courses, certs }) => {
        this.courses.set(courses ?? []);
        const map: Record<number, Certificate> = {};
        (certs ?? []).forEach((c) => {
          map[c.courseId] = c;
        });
        this.certs.set(map);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load courses');
        this.loading.set(false);
      },
    });
  }

  protected filteredCourses(): EnrolledCourse[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.courses();
    return this.courses().filter((c) => c.courseTitle.toLowerCase().includes(term));
  }

  protected thumbnail(course: EnrolledCourse): string {
    return getThumbnailUrl(course.thumbnailUrl);
  }

  protected certificateFor(courseId: number): Certificate | undefined {
    return this.certs()[courseId];
  }
}
