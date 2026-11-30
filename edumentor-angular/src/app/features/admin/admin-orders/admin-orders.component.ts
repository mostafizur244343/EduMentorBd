import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate } from '../../../core/utils';
import { Order } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

type StatusFilter = 'All' | 'Pending' | 'Approved' | 'Rejected';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './admin-orders.component.html',
})
export class AdminOrdersComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);

  protected readonly orders = signal<Order[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<StatusFilter>('All');

  protected readonly statusFilters: StatusFilter[] = ['All', 'Pending', 'Approved', 'Rejected'];

  protected readonly filteredOrders = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.orders().filter((o) => {
      const matchesSearch =
        !term ||
        (o.studentName ?? '').toLowerCase().includes(term) ||
        (o.transactionId ?? '').toLowerCase().includes(term) ||
        (o.courseTitle ?? '').toLowerCase().includes(term);
      const matchesStatus = filter === 'All' || o.status === filter;
      return matchesSearch && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.loadOrders();
  }

  protected loadOrders(): void {
    this.isLoading.set(true);
    this.adminService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders ?? []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load orders');
        this.isLoading.set(false);
      },
    });
  }

  protected handleProcessOrder(order: Order, approve: boolean): void {
    const action = approve ? 'approve' : 'reject';
    let reason: string | undefined;
    if (!approve) {
      reason = window.prompt('Please enter the reason for rejection (optional):') || undefined;
    }
    if (!window.confirm(`Are you sure you want to ${action} this enrollment?`)) return;
    this.adminService.approveOrder(order.id, approve, reason).subscribe({
      next: () => {
        this.toast.showSuccess(`Order ${action}d successfully!`);
        this.orders.update((list) =>
          list.map((o) =>
            o.id === order.id
              ? { ...o, status: approve ? 'Approved' : 'Rejected', statusReason: reason }
              : o,
          ),
        );
      },
      error: (err: unknown) =>
        this.toast.showError(errorMessage(err) || `Failed to ${action} order`),
    });
  }

  protected isPending(order: Order): boolean {
    return order.status === 'Pending';
  }

  protected formatDate(value: string): string {
    return formatDate(value);
  }

  protected initial(name?: string): string {
    return (name?.[0] ?? 'U').toUpperCase();
  }
}
