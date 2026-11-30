import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, IconComponent],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  dashboardPath(): string {
    if (!this.auth.isLoggedIn()) return '/';
    if (this.auth.hasRole('Admin')) return '/admin/dashboard';
    if (this.auth.hasRole('Teacher')) return '/teacher/dashboard';
    return '/student/dashboard';
  }

  handleLogout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
