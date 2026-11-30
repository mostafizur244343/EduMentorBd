import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AdminService } from '../../../core/services/admin.service';
import { AuthService } from '../../../core/auth.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate } from '../../../core/utils';
import { RecentUser } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './user-management.component.html',
})
export class UserManagementComponent implements OnInit, OnDestroy {
  private readonly adminService = inject(AdminService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly users = signal<RecentUser[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly searchTerm = signal('');
  protected readonly isTeachersView = signal(false);

  private routerSub: Subscription | null = null;

  protected readonly heading = computed(() => (this.isTeachersView() ? 'Teachers' : 'Students'));
  protected readonly subtitle = computed(() =>
    this.isTeachersView() ? 'Instructor Accounts & Verification' : 'Student Accounts & Security Control',
  );

  protected readonly filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.users();
    return this.users().filter(
      (u) => u.fullName.toLowerCase().includes(term) || u.email.toLowerCase().includes(term),
    );
  });

  ngOnInit(): void {
    this.detectView();
    this.loadUsers();
    // Same component serves /admin/students and /admin/teachers; Angular reuses
    // the instance when switching between them, so reload on navigation.
    this.routerSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        this.detectView();
        this.loadUsers();
      });
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
  }

  /** Teachers route if the URL starts with /admin/teachers (falls back to the child route segment). */
  private detectView(): void {
    const fromUrl = this.router.url.startsWith('/admin/teachers');
    const fromRoute = this.route.snapshot.url[0]?.path === 'teachers';
    this.isTeachersView.set(fromUrl || fromRoute);
  }

  protected loadUsers(): void {
    this.isLoading.set(true);
    const source$ = this.isTeachersView()
      ? this.adminService.getTeachers()
      : this.adminService.getStudents();
    source$.subscribe({
      next: (users) => {
        this.users.set(users ?? []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load users');
        this.isLoading.set(false);
      },
    });
  }

  protected handleToggleStatus(user: RecentUser): void {
    if (user.userId === this.authService.currentUser()?.id) {
      this.toast.showError('You cannot block yourself!');
      return;
    }
    const action = user.isActive ? 'block' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} ${user.fullName}?`)) return;
    this.adminService.toggleUserStatus(user.userId).subscribe({
      next: () => {
        this.toast.showSuccess(`User ${user.isActive ? 'blocked' : 'activated'} successfully`);
        this.users.update((list) =>
          list.map((u) => (u.userId === user.userId ? { ...u, isActive: !u.isActive } : u)),
        );
      },
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to change user status'),
    });
  }

  protected handleVerifyTeacher(user: RecentUser): void {
    if (!window.confirm(`Verify and approve ${user.fullName} as an instructor?`)) return;
    this.adminService.verifyTeacher(user.userId).subscribe({
      next: () => {
        this.toast.showSuccess('Teacher verified successfully!');
        this.loadUsers();
      },
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to verify teacher'),
    });
  }

  protected rolesOf(user: RecentUser): string[] {
    if (user.roles?.length) return user.roles;
    if (typeof user.role === 'string' && user.role) return [user.role];
    if (Array.isArray(user.role)) return user.role;
    return ['Student'];
  }

  protected isTeacher(user: RecentUser): boolean {
    return this.rolesOf(user).includes('Teacher');
  }

  protected formatDate(value: string): string {
    return formatDate(value);
  }

  protected initial(name: string): string {
    return (name?.[0] ?? 'U').toUpperCase();
  }
}
