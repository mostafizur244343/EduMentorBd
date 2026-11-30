import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/auth.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage } from '../../../core/utils';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, FormsModule, IconComponent],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected role: 'Student' | 'Teacher' = 'Student';
  protected fullName = '';
  protected userIdentifier = '';
  protected password = '';
  protected confirmPassword = '';
  protected isLoading = false;

  protected setRole(role: 'Student' | 'Teacher'): void {
    this.role = role;
  }

  protected handleSubmit(): void {
    if (this.password !== this.confirmPassword) {
      this.toast.showError('Passwords do not match');
      return;
    }
    this.isLoading = true;
    this.auth
      .register({
        fullName: this.fullName,
        userIdentifier: this.userIdentifier,
        password: this.password,
        role: this.role,
      })
      .subscribe({
        next: (res: unknown) => {
          this.isLoading = false;
          const message =
            (res as { message?: string } | null)?.message ??
            (this.role === 'Teacher'
              ? 'Applied successfully! Wait for admin approval.'
              : 'Registration successful! Please login.');
          this.toast.showSuccess(message);
          this.fullName = '';
          this.userIdentifier = '';
          this.password = '';
          this.confirmPassword = '';
          void this.router.navigate(['/login']);
        },
        error: (err: unknown) => {
          this.toast.showError(errorMessage(err) || 'Registration failed');
          this.isLoading = false;
        },
      });
  }
}
