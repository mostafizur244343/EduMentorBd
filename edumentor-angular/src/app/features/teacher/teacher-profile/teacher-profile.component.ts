import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TeacherService } from '../../../core/services/teacher.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, getThumbnailUrl } from '../../../core/utils';
import { TeacherProfile } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-teacher-profile',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './teacher-profile.component.html',
})
export class TeacherProfileComponent implements OnInit {
  private readonly teacherService = inject(TeacherService);
  private readonly toast = inject(ToastService);

  readonly profile = signal<TeacherProfile | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);

  readonly thumb = getThumbnailUrl;

  // Editable form (bound to a local copy so Cancel can discard changes)
  form: TeacherProfile = {};
  /** Backend TeacherProfileDto also has `qualification`; the shared model omits it. */
  qualification = '';

  ngOnInit(): void {
    this.teacherService.getProfile().subscribe({
      next: (data) => {
        this.profile.set(data);
        this.form = { ...data };
        this.qualification = (data['qualification'] as string | undefined) ?? '';
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load profile');
        this.loading.set(false);
      },
    });
  }

  initial(): string {
    return this.form.fullName?.charAt(0)?.toUpperCase() ?? this.profile()?.fullName?.charAt(0)?.toUpperCase() ?? 'T';
  }

  resetForm(): void {
    this.form = { ...(this.profile() ?? {}) };
    this.qualification = (this.profile()?.['qualification'] as string | undefined) ?? '';
  }

  save(): void {
    if (!this.form.fullName?.trim()) {
      this.toast.showError('Full name is required');
      return;
    }
    this.saving.set(true);
    this.teacherService.updateProfile({ ...this.form, qualification: this.qualification }).subscribe({
      next: () => {
        this.toast.showSuccess('Profile updated successfully');
        this.profile.set({ ...this.form, qualification: this.qualification });
        this.saving.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to update profile');
        this.saving.set(false);
      },
    });
  }
}
