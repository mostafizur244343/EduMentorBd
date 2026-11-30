import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { TeacherService } from '../../../core/services/teacher.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, getThumbnailUrl } from '../../../core/utils';
import { CourseDetail, LessonResponseDto } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

interface LessonForm {
  title: string;
  description: string;
  videoUrl: string;
  duration: number | null;
  orderIndex: number;
  isFree: boolean;
}

function blankLessonForm(orderIndex: number): LessonForm {
  return { title: '', description: '', videoUrl: '', duration: null, orderIndex, isFree: false };
}

@Component({
  selector: 'app-course-manager',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './course-manager.component.html',
})
export class CourseManagerComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly courseService = inject(CourseService);
  private readonly teacherService = inject(TeacherService);
  private readonly toast = inject(ToastService);

  readonly course = signal<CourseDetail | null>(null);
  readonly loading = signal(true);
  readonly courseId = Number(this.route.snapshot.paramMap.get('id'));

  readonly thumb = getThumbnailUrl;

  showSectionForm = false;
  sectionTitle = '';
  editingSectionId: number | null = null;
  editingSectionTitle = '';

  activeSectionId: number | null = null;
  lessonForm: LessonForm = blankLessonForm(1);
  editingLessonId: number | null = null;

  ngOnInit(): void {
    this.loadCourse();
  }

  loadCourse(): void {
    this.loading.set(true);
    this.courseService.getCourseById(this.courseId).subscribe({
      next: (data) => {
        this.course.set(data);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load course details');
        this.loading.set(false);
      },
    });
  }

  isPublished(): boolean {
    const status = (this.course()?.status ?? '').toLowerCase();
    return status === 'published' || status === 'approved';
  }

  // ---------- Sections ----------
  handleAddSection(): void {
    if (!this.sectionTitle.trim()) return;
    const orderIndex = (this.course()?.sections?.length ?? 0) + 1;
    this.teacherService
      .createSection({ courseId: this.courseId, title: this.sectionTitle.trim(), orderIndex })
      .subscribe({
        next: () => {
          this.toast.showSuccess('Section added successfully');
          this.sectionTitle = '';
          this.showSectionForm = false;
          this.loadCourse();
        },
        error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to create section'),
      });
  }

  startEditSection(sectionId: number, title: string): void {
    this.editingSectionId = sectionId;
    this.editingSectionTitle = title;
  }

  saveSection(sectionId: number, orderIndex: number): void {
    if (!this.editingSectionTitle.trim()) return;
    this.teacherService
      .updateSection(sectionId, { title: this.editingSectionTitle.trim(), orderIndex })
      .subscribe({
        next: () => {
          this.toast.showSuccess('Section updated');
          this.editingSectionId = null;
          this.loadCourse();
        },
        error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to update section'),
      });
  }

  deleteSection(sectionId: number): void {
    if (!confirm('Are you sure you want to delete this section and all its lessons?')) return;
    this.teacherService.deleteSection(sectionId).subscribe({
      next: () => {
        this.toast.showSuccess('Section deleted');
        this.loadCourse();
      },
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to delete section'),
    });
  }

  // ---------- Lessons ----------
  toggleLessonForm(sectionId: number, lessonCount: number): void {
    if (this.activeSectionId === sectionId && this.editingLessonId === null) {
      this.activeSectionId = null;
      return;
    }
    this.activeSectionId = sectionId;
    this.editingLessonId = null;
    this.lessonForm = blankLessonForm(lessonCount + 1);
  }

  startEditLesson(sectionId: number, lesson: LessonResponseDto): void {
    this.activeSectionId = sectionId;
    this.editingLessonId = lesson.id;
    // Backend LessonResponseDto only carries id/title/videoUrl/content; the
    // shared model also exposes description/duration/isFree/orderIndex.
    this.lessonForm = {
      title: lesson.title ?? '',
      description: lesson.description ?? (lesson as unknown as { content?: string }).content ?? '',
      videoUrl: lesson.videoUrl ?? '',
      duration: lesson.duration ?? null,
      orderIndex: lesson.orderIndex ?? 1,
      isFree: lesson.isFree ?? false,
    };
  }

  /** Backend LessonCreateDto: { sectionId, title, videoUrl, content, isFreePreview, orderIndex }.
   *  The form's `description` maps to `content` and `isFree` to `isFreePreview`;
   *  `duration` has no backend field and is sent along (ignored by the API). */
  private lessonPayload(sectionId: number): Record<string, unknown> {
    return {
      sectionId,
      title: this.lessonForm.title.trim(),
      videoUrl: this.lessonForm.videoUrl.trim(),
      content: this.lessonForm.description.trim(),
      isFreePreview: this.lessonForm.isFree,
      orderIndex: this.lessonForm.orderIndex,
      duration: this.lessonForm.duration,
    };
  }

  saveLesson(sectionId: number): void {
    if (!this.lessonForm.title.trim() || !this.lessonForm.videoUrl.trim()) {
      this.toast.showError('Please fill in lesson title and video URL');
      return;
    }
    const payload = this.lessonPayload(sectionId);
    if (this.editingLessonId !== null) {
      // Backend LessonUpdateDto only declares title/videoUrl; extra fields are ignored.
      this.teacherService.updateLesson(this.editingLessonId, payload).subscribe({
        next: () => {
          this.toast.showSuccess('Lesson updated');
          this.activeSectionId = null;
          this.editingLessonId = null;
          this.loadCourse();
        },
        error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to update lesson'),
      });
    } else {
      this.teacherService.addLesson(payload).subscribe({
        next: () => {
          this.toast.showSuccess('Lesson added successfully');
          this.activeSectionId = null;
          this.loadCourse();
        },
        error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to add lesson'),
      });
    }
  }

  deleteLesson(lessonId: number): void {
    if (!confirm('Are you sure you want to remove this lesson?')) return;
    this.teacherService.deleteLesson(lessonId).subscribe({
      next: () => {
        this.toast.showSuccess('Lesson removed');
        this.loadCourse();
      },
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to delete lesson'),
    });
  }

  // ---------- Publish ----------
  handlePublish(): void {
    if (!confirm('Ready to publish this course?')) return;
    this.courseService.publishCourse(this.courseId).subscribe({
      next: () => {
        this.toast.showSuccess('Course Published Successfully!');
        this.loadCourse();
      },
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Publishing failed'),
    });
  }
}
