import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ContactService } from '../../../core/services/contact.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate } from '../../../core/utils';
import { ContactMessage } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

type StatusFilter = 'All' | 'Unread' | 'Read';

@Component({
  selector: 'app-admin-messages',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './admin-messages.component.html',
})
export class AdminMessagesComponent implements OnInit {
  private readonly contactService = inject(ContactService);
  private readonly toast = inject(ToastService);

  protected readonly messages = signal<ContactMessage[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<StatusFilter>('All');
  protected readonly selectedMessage = signal<ContactMessage | null>(null);

  protected readonly statusFilters: StatusFilter[] = ['All', 'Unread', 'Read'];

  protected readonly unreadCount = computed(
    () => this.messages().filter((m) => !m.isRead).length,
  );

  protected readonly filteredMessages = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.messages().filter((m) => {
      const matchesSearch =
        !term ||
        (m.name ?? '').toLowerCase().includes(term) ||
        (m.email ?? '').toLowerCase().includes(term) ||
        (m.message ?? '').toLowerCase().includes(term) ||
        (m.subject ?? '').toLowerCase().includes(term);
      const matchesStatus =
        filter === 'All' ||
        (filter === 'Read' ? !!m.isRead : !m.isRead);
      return matchesSearch && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.loadMessages();
  }

  protected loadMessages(): void {
    this.isLoading.set(true);
    this.contactService.getMessages().subscribe({
      next: (messages) => {
        this.messages.set(messages ?? []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load messages');
        this.isLoading.set(false);
      },
    });
  }

  protected selectMessage(msg: ContactMessage): void {
    this.selectedMessage.set(msg);
  }

  protected handleMarkAsRead(id: number): void {
    this.contactService.markAsRead(id).subscribe({
      next: () => {
        this.messages.update((list) =>
          list.map((m) => (m.id === id ? { ...m, isRead: true } : m)),
        );
        const selected = this.selectedMessage();
        if (selected?.id === id) this.selectedMessage.set({ ...selected, isRead: true });
        this.toast.showSuccess('Message marked as read');
      },
      error: (err: unknown) =>
        this.toast.showError(errorMessage(err) || 'Failed to update message'),
    });
  }

  protected handleDelete(id: number): void {
    if (!window.confirm('Delete this message permanently?')) return;
    this.contactService.deleteMessage(id).subscribe({
      next: () => {
        this.messages.update((list) => list.filter((m) => m.id !== id));
        if (this.selectedMessage()?.id === id) this.selectedMessage.set(null);
        this.toast.showSuccess('Message deleted');
      },
      error: (err: unknown) =>
        this.toast.showError(errorMessage(err) || 'Failed to delete message'),
    });
  }

  protected formatDate(value?: string): string {
    return formatDate(value);
  }

  protected formatDateTime(value?: string): string {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
  }

  protected initial(name?: string): string {
    return (name?.[0] ?? '?').toUpperCase();
  }
}
