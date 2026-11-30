import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { OrderService } from '../../../core/services/order.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, getThumbnailUrl } from '../../../core/utils';
import { CourseDetail } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './payment.component.html',
})
export class PaymentComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly courseService = inject(CourseService);
  private readonly orderService = inject(OrderService);
  private readonly toast = inject(ToastService);

  protected readonly courseId = Number(this.route.snapshot.paramMap.get('id'));
  protected readonly course = signal<CourseDetail | null>(null);
  protected readonly loading = signal(true);
  protected readonly submitting = signal(false);

  protected paymentMethod = 'bKash';
  protected senderNumber = '';
  protected transactionId = '';

  ngOnInit(): void {
    this.courseService.getCourseById(this.courseId).subscribe({
      next: (data) => {
        this.course.set(data);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load course');
        this.loading.set(false);
      },
    });
  }

  protected thumbnail(): string {
    return getThumbnailUrl(this.course()?.thumbnailUrl ?? this.course()?.thumbnail);
  }

  protected submit(): void {
    if (!this.senderNumber.trim() || !this.transactionId.trim()) {
      this.toast.showError('Please enter your sender number and transaction ID.');
      return;
    }
    this.submitting.set(true);
    this.orderService
      .purchase({
        courseId: this.courseId,
        senderNumber: this.senderNumber.trim(),
        transactionId: this.transactionId.trim(),
        paymentMethod: this.paymentMethod,
      })
      .subscribe({
        next: () => {
          this.toast.showSuccess('Order submitted! Waiting for admin approval.');
          this.submitting.set(false);
          void this.router.navigate(['/student/my-orders']);
        },
        error: (err: unknown) => {
          // Backend message covers already-enrolled / duplicate-pending cases.
          this.toast.showError(errorMessage(err) || 'Payment submission failed');
          this.submitting.set(false);
        },
      });
  }
}
