import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/auth.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage } from '../../../core/utils';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, FormsModule, IconComponent],
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected email = '';
  protected password = '';
  protected isLoading = false;

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      void this.router.navigate([this.dashboardPath()], { replaceUrl: true });
    }
  }

  protected dashboardPath(): string {
    if (this.auth.hasRole('Admin')) return '/admin/dashboard';
    if (this.auth.hasRole('Teacher')) return '/teacher/dashboard';
    return '/student/dashboard';
  }

  protected handleSubmit(): void {
    if (!this.email.trim() || !this.password) return;
    this.isLoading = true;
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.toast.showSuccess('Welcome back to EduMentorBD!');
        this.isLoading = false;
        void this.router.navigate([this.dashboardPath()]);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Invalid credentials. Please try again.');
        this.isLoading = false;
      },
    });
  }
}
