import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../../core/services/course.service';
import { ContactService } from '../../../core/services/contact.service';
import { ToastService } from '../../../core/toast.service';
import { Category, Course, PublicStats } from '../../../core/models';
import { errorMessage } from '../../../core/utils';
import { IconComponent } from '../../../shared/icon/icon.component';
import { IconName } from '../../../shared/icon/icons';
import { CourseCardComponent } from '../../../shared/course-card/course-card.component';

interface HeroSlide {
  badge: string;
  title: string;
  desc: string;
  cta: string;
  deco: string;
}

const SLIDES: HeroSlide[] = [
  {
    badge: '🎯 NEW BATCH',
    title: 'SSC 2026 PREPARATION',
    desc: 'Best teachers · HD Videos · Chapter-wise MCQ Tests',
    cta: 'Enroll Now',
    deco: 'SSC',
  },
  {
    badge: '🔥 HOT',
    title: 'HSC 2026 MASTERCLASS',
    desc: 'Physics · Chemistry · Biology · Math — All subjects covered',
    cta: 'Browse Courses',
    deco: 'HSC',
  },
  {
    badge: '🏆 TOP',
    title: 'ADMISSION TARGET 2026',
    desc: 'BUET · Medical · DU — Strategic mentored preparation',
    cta: 'Start Learning',
    deco: 'ADM',
  },
  {
    badge: '💡 SKILL',
    title: 'SKILL DEVELOPMENT',
    desc: 'Web Dev · Graphic Design · Freelancing Masterclasses',
    cta: 'Level Up',
    deco: 'SKILL',
  },
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, FormsModule, IconComponent, CourseCardComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly courseService = inject(CourseService);
  private readonly contactService = inject(ContactService);
  private readonly toast = inject(ToastService);

  protected readonly courses = signal<Course[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly stats = signal<PublicStats>({ students: 0, teachers: 0, lessons: 0, courses: 0 });
  protected readonly isLoading = signal(true);
  protected readonly currentSlide = signal(0);
  protected readonly slides = SLIDES;

  protected contactName = '';
  protected contactInfo = '';
  protected contactMessage = '';
  protected isSubmitting = false;

  private slideTimer: ReturnType<typeof setInterval> | undefined;
  private settled = 0;

  /** Clears the loading spinner once all three data calls have settled. */
  private markSettled(): void {
    this.settled++;
    if (this.settled >= 3) this.isLoading.set(false);
  }

  ngOnInit(): void {
    this.courseService.getCourses().subscribe({
      next: (data) => this.courses.set(Array.isArray(data) ? data : []),
      error: () => {
        this.courses.set([]);
        this.markSettled();
      },
      complete: () => this.markSettled(),
    });
    this.courseService.getCategories().subscribe({
      next: (data) => this.categories.set(Array.isArray(data) ? data : []),
      error: () => {
        this.categories.set([]);
        this.markSettled();
      },
      complete: () => this.markSettled(),
    });
    this.courseService.getPublicStats().subscribe({
      next: (data) =>
        this.stats.set({
          students: data.students ?? 0,
          teachers: data.teachers ?? 0,
          lessons: data.lessons ?? 0,
          courses: data.courses ?? 0,
        }),
      error: () => this.markSettled(),
      complete: () => this.markSettled(),
    });
    // Safety timeout so the page never hangs on loading if one call stalls.
    window.setTimeout(() => this.isLoading.set(false), 8000);
    this.slideTimer = setInterval(() => {
      this.currentSlide.update((i) => (i + 1) % SLIDES.length);
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.slideTimer) clearInterval(this.slideTimer);
  }

  protected goToSlide(i: number): void {
    this.currentSlide.set(i);
  }

  protected formatStat(num: number): string {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K+';
    return num.toString() + '+';
  }

  protected featuredCourses(): Course[] {
    return this.courses().slice(0, 8);
  }

  protected getCoursesByCategory(categoryName: string): Course[] {
    return this.courses()
      .filter((c) => c.category && c.category.includes(categoryName))
      .slice(0, 4);
  }

  protected categoryIcon(name: string): IconName {
    switch (name) {
      case 'JSC':
        return 'Calculator';
      case 'SSC':
        return 'School';
      case 'HSC':
        return 'GraduationCap';
      case 'Admission':
        return 'Rocket';
      case 'Skill Development':
      case 'Computer Programming':
        return 'Laptop';
      case 'Job Preparation':
      case 'Graphics Design':
        return 'Briefcase';
      case 'Web Design':
        return 'Globe';
      case 'Digital Marketing':
        return 'Zap';
      case 'SEO':
        return 'Search';
      default:
        return 'GraduationCap';
    }
  }

  protected submitContact(): void {
    if (!this.contactName.trim() || !this.contactInfo.trim() || !this.contactMessage.trim()) return;
    this.isSubmitting = true;
    // Angular ContactService takes { name, email, message }; React's
    // contactInfo field ("Email or Phone") is mapped to email here.
    this.contactService
      .sendMessage({ name: this.contactName, email: this.contactInfo, message: this.contactMessage })
      .subscribe({
        next: () => {
          this.toast.showSuccess('Thank you! Your message has been sent.');
          this.contactName = '';
          this.contactInfo = '';
          this.contactMessage = '';
          this.isSubmitting = false;
        },
        error: (err: unknown) => {
          this.toast.showError(errorMessage(err));
          this.isSubmitting = false;
        },
      });
  }
}
