import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage } from '../../../core/utils';
import { Category } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

/** Backend DepartmentDto carries an optional categoryId; the service type omits it. */
interface DepartmentOption {
  id: number;
  name: string;
  categoryId?: number;
}

@Component({
  selector: 'app-create-course',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './create-course.component.html',
})
export class CreateCourseComponent implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly categories = signal<Category[]>([]);
  readonly allDepartments = signal<DepartmentOption[]>([]);
  readonly submitting = signal(false);

  title = '';
  code = '';
  categoryId: number | null = null;
  departmentId: number | null = null;
  price: number | null = null;
  discountPrice: number | null = null;
  description = '';
  startDate = '';
  endDate = '';

  thumbnail: File | null = null;
  thumbnailPreview: string | null = null;

  /** React filtered departments by the selected category; when the backend
   *  returns no categoryId on a department, keep it visible. */
  readonly filteredDepartments = computed(() => {
    const cat = this.categoryId;
    if (!cat) return [];
    return this.allDepartments().filter((d) => d.categoryId == null || d.categoryId === cat);
  });

  ngOnInit(): void {
    this.courseService.getCategories().subscribe({
      next: (cats) => this.categories.set(cats ?? []),
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to load categories'),
    });
    this.courseService.getDepartments().subscribe({
      next: (depts) =>
        this.allDepartments.set((depts ?? []) as unknown as DepartmentOption[]),
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to load departments'),
    });
  }

  onCategoryChange(): void {
    // Reset the department when the category changes (React behaviour).
    this.departmentId = null;
  }

  handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.thumbnail = file;
    const reader = new FileReader();
    reader.onloadend = () => {
      this.thumbnailPreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeThumbnail(): void {
    this.thumbnail = null;
    this.thumbnailPreview = null;
  }

  handleSubmit(): void {
    if (!this.title.trim() || !this.categoryId || !this.departmentId) {
      this.toast.showError('Please fill in all required fields');
      return;
    }
    this.submitting.set(true);
    // Field names must match CourseCreateDto (Title, Code, Description, Price,
    // DiscountPrice, DepartmentId, CategoryId, StartDate, EndDate, Thumbnail).
    const data = new FormData();
    data.append('Title', this.title.trim());
    data.append('Code', this.code.trim() || `CSC-${Math.floor(Math.random() * 10000)}`);
    data.append('Price', String(this.price ?? 0));
    if (this.discountPrice != null) data.append('DiscountPrice', String(this.discountPrice));
    data.append('Description', this.description.trim());
    data.append('CategoryId', String(this.categoryId));
    data.append('DepartmentId', String(this.departmentId));
    if (this.startDate) data.append('StartDate', this.startDate);
    if (this.endDate) data.append('EndDate', this.endDate);
    if (this.thumbnail) data.append('Thumbnail', this.thumbnail);

    this.courseService.createCourse(data).subscribe({
      next: () => {
        this.toast.showSuccess("Course created! Let's add some content.");
        void this.router.navigate(['/teacher/courses']);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to create course');
        this.submitting.set(false);
      },
    });
  }
}
