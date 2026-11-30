import { Component, inject, OnInit, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate, getThumbnailUrl } from '../../../core/utils';
import { Order } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

interface StatusConfig {
  label: string;
  classes: string;
  icon: 'CheckCircle2' | 'Clock' | 'XCircle' | 'Hash';
}

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [NgClass, RouterLink, IconComponent],
  templateUrl: './order-history.component.html',
})
export class OrderHistoryComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly toast = inject(ToastService);

  protected readonly orders = signal<Order[]>([]);
  protected readonly loading = signal(true);

  protected readonly formatDate = formatDate;

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe({
      next: (data) => {
        this.orders.set(data ?? []);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load purchase history');
        this.loading.set(false);
      },
    });
  }

  protected statusConfig(status: string): StatusConfig {
    switch (status) {
      case 'Approved':
        return { label: 'Completed', classes: 'text-emerald-600 bg-emerald-500/10', icon: 'CheckCircle2' };
      case 'Pending':
        return { label: 'Processing', classes: 'text-amber-600 bg-amber-500/10', icon: 'Clock' };
      case 'Rejected':
        return { label: 'Failed', classes: 'text-rose-500 bg-rose-500/10', icon: 'XCircle' };
      default:
        return { label: status, classes: 'text-slate-500 bg-slate-500/10', icon: 'Hash' };
    }
  }

  protected thumbnail(order: Order): string {
    return getThumbnailUrl(order.courseThumbnail);
  }
}
