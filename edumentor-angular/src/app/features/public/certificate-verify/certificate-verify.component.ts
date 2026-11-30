import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CertificateService } from '../../../core/services/certificate.service';
import { ToastService } from '../../../core/toast.service';
import { CertificateVerifyResult } from '../../../core/models';
import { errorMessage, formatDate } from '../../../core/utils';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-certificate-verify',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './certificate-verify.component.html',
})
export class CertificateVerifyComponent {
  private readonly certificateService = inject(CertificateService);
  private readonly toast = inject(ToastService);

  protected token = '';
  protected loading = false;
  protected certificate: CertificateVerifyResult | null = null;
  protected error: string | null = null;

  protected handleVerify(): void {
    if (!this.token.trim()) return;
    this.loading = true;
    this.error = null;
    this.certificate = null;
    this.certificateService.verify(this.token.trim()).subscribe({
      next: (data) => {
        this.loading = false;
        // Backend returns the certificate record on success; an explicit
        // validity flag, when present, decides. A 200 with a record = valid.
        const valid = data.isValid ?? data.valid ?? true;
        if (valid) {
          this.certificate = data;
          this.toast.showSuccess('Certificate verified successfully!');
        } else {
          this.error = data.message || 'Certificate not found or invalid';
          this.toast.showError('Verification failed');
        }
      },
      error: (err: unknown) => {
        this.loading = false;
        this.error = errorMessage(err) || 'Certificate not found or invalid';
        this.toast.showError('Verification failed');
      },
    });
  }

  protected formatDate(value?: string | null): string {
    return formatDate(value);
  }
}
