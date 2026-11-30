import { Component, inject, input } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export interface SidebarItem {
  label: string;
  path: string;
  icon: IconName;
  badge?: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent {
  readonly items = input.required<SidebarItem[]>();
  readonly roleName = input.required<string>();

  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  handleLogout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
