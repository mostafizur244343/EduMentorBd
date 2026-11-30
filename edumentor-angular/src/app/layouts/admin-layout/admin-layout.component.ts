import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent, SidebarItem } from '../../shared/sidebar/sidebar.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent],
  templateUrl: './admin-layout.component.html',
})
export class AdminLayoutComponent {
  protected readonly navItems: SidebarItem[] = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: 'LayoutDashboard' },
    { label: 'Approvals', path: '/admin/approvals', icon: 'ClipboardCheck' },
    { label: 'Revenue', path: '/admin/revenue', icon: 'TrendingUp' },
    { label: 'Students', path: '/admin/students', icon: 'Users' },
    { label: 'Teachers', path: '/admin/teachers', icon: 'UserCheck' },
    { label: 'Orders', path: '/admin/orders', icon: 'ShoppingCart' },
    { label: 'Messages', path: '/admin/messages', icon: 'MessageSquare' },
  ];
}
