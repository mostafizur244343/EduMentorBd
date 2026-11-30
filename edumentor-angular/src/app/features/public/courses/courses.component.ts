import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../../core/services/course.service';
import { Category, Course } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CourseCardComponent } from '../../../shared/course-card/course-card.component';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [FormsModule, IconComponent, CourseCardComponent],
  templateUrl: './courses.component.html',
})
export class CoursesComponent implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly courses = signal<Course[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly selectedCategory = signal<string>('All');
  protected readonly searchQuery = signal('');

  protected readonly filteredCourses = computed(() => {
    const query = this.searchQuery().toLowerCase();
    const category = this.selectedCategory();
    return this.courses().filter((course) => {
      const matchesCategory = category === 'All' || course.category === category;
      const matchesSearch =
        course.title.toLowerCase().includes(query) ||
        (course.description ?? '').toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  });

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const cat = params.get('category');
      this.selectedCategory.set(cat ?? 'All');
    });
    this.courseService.getCourses().subscribe({
      next: (data) => this.courses.set(Array.isArray(data) ? data : []),
      error: () => {
        this.courses.set([]);
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
    this.courseService.getCategories().subscribe({
      next: (data) => this.categories.set(Array.isArray(data) ? data : []),
      error: () => this.categories.set([]),
    });
    // Safety timeout so a stalled request never leaves the page spinning.
    window.setTimeout(() => this.loading.set(false), 8000);
  }

  protected handleCategoryChange(categoryName: string): void {
    this.selectedCategory.set(categoryName);
    void this.router.navigate(['/courses'], {
      queryParams: categoryName === 'All' ? {} : { category: categoryName },
    });
  }

  protected onSearchChange(value: string): void {
    this.searchQuery.set(value);
  }
}
