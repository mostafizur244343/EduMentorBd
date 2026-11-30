import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StudentService } from '../../../core/services/student.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage } from '../../../core/utils';
import { StudentProfile } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

/** React's profile form used fields the backend profile DTO does not declare
 *  (school/college/guardian). They are carried on the index signature of
 *  StudentProfile; declare them explicitly here for type safety. */
interface StudentProfileForm extends StudentProfile {
  schoolName?: string;
  collegeName?: string;
  guardianName?: string;
  guardianPhone?: string;
  studentId?: string;
}

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './student-profile.component.html',
})
export class StudentProfileComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected form: StudentProfileForm = {};

  /** True once a 404/401 showed the primary /students/profile endpoints are not
   *  the ones this backend serves — then the /profile/student alternates are used.
   *  (401 happens when the backend's StudentsController auth scheme is not the
   *  JWT bearer scheme; the alternates use the ProfileController, which is.) */
  private useAlt = false;

  ngOnInit(): void {
    this.loadProfile();
  }

  private loadProfile(): void {
    this.loading.set(true);
    this.studentService.getProfile().subscribe({
      next: (data) => {
        this.form = { ...(data as StudentProfileForm) };
        this.loading.set(false);
      },
      error: (err: unknown) => {
        if (this.isNotFound(err)) {
          this.useAlt = true;
          this.studentService.getProfileAlt().subscribe({
            next: (data) => {
              this.form = { ...(data as StudentProfileForm) };
              this.loading.set(false);
            },
            error: (altErr: unknown) => {
              this.toast.showError(errorMessage(altErr) || 'Failed to load profile');
              this.loading.set(false);
            },
          });
        } else {
          this.toast.showError(errorMessage(err) || 'Failed to load profile');
          this.loading.set(false);
        }
      },
    });
  }

  protected save(): void {
    this.saving.set(true);
    const payload: StudentProfile = { ...this.form };
    const save$ = this.useAlt
      ? this.studentService.updateProfileAlt(payload)
      : this.studentService.updateProfile(payload);
    save$.subscribe({
      next: () => {
        this.toast.showSuccess('Profile updated successfully');
        this.saving.set(false);
      },
      error: (err: unknown) => {
        if (!this.useAlt && this.isNotFound(err)) {
          this.useAlt = true;
          this.studentService.updateProfileAlt(payload).subscribe({
            next: () => {
              this.toast.showSuccess('Profile updated successfully');
              this.saving.set(false);
            },
            error: (altErr: unknown) => {
              this.toast.showError(errorMessage(altErr) || 'Failed to update profile');
              this.saving.set(false);
            },
          });
        } else {
          this.toast.showError(errorMessage(err) || 'Failed to update profile');
          this.saving.set(false);
        }
      },
    });
  }

  protected initial(): string {
    return this.form.fullName?.[0]?.toUpperCase() ?? '?';
  }

  private isNotFound(err: unknown): boolean {
    if (typeof err !== 'object' || err === null || !('status' in err)) return false;
    const status = (err as { status?: number }).status;
    return status === 404 || status === 401;
  }
}
