import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthApiService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage } from '../../../core/utils';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [RouterLink, FormsModule, IconComponent],
  templateUrl: './forgot-password.component.html',
})
export class ForgotPasswordComponent {
  private readonly authApi = inject(AuthApiService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected step: 1 | 2 = 1;
  protected isLoading = false;
  protected userId = '';
  protected identifier = '';
  protected otp = '';
  protected newPassword = '';
  protected debugOtp: string | undefined;

  protected handleRequestOtp(): void {
    if (!this.identifier.trim()) return;
    this.isLoading = true;
    this.authApi.sendOtp(this.identifier).subscribe({
      next: (data) => {
        this.userId = data.userId;
        this.debugOtp = data.debugOtp;
        this.step = 2;
        this.isLoading = false;
        this.toast.showSuccess(data.message || 'OTP sent! Check the dev note below for the debug code.');
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'User not found');
        this.isLoading = false;
      },
    });
  }

  protected handleResetPassword(): void {
    if (!this.otp.trim() || !this.newPassword) return;
    this.isLoading = true;
    this.authApi.resetPassword({ userId: this.userId, otp: this.otp, newPassword: this.newPassword }).subscribe({
      next: () => {
        this.toast.showSuccess('Password reset successfully!');
        this.isLoading = false;
        void this.router.navigate(['/login']);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Invalid OTP or request failed');
        this.isLoading = false;
      },
    });
  }

  protected backToStepOne(): void {
    this.step = 1;
  }
}
