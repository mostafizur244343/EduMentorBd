import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent, SidebarItem } from '../../shared/sidebar/sidebar.component';

@Component({
  selector: 'app-student-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent],
  templateUrl: './student-layout.component.html',
})
export class StudentLayoutComponent {
  protected readonly navItems: SidebarItem[] = [
    { label: 'Dashboard', path: '/student/dashboard', icon: 'LayoutDashboard' },
    { label: 'My Profile', path: '/student/profile', icon: 'User' },
    { label: 'My Courses', path: '/student/my-courses', icon: 'BookOpen' },
    { label: 'Purchase History', path: '/student/my-orders', icon: 'History' },
    // React pointed "Buy More" at /student/buy-courses, which had no route — point at the public course catalog instead.
    { label: 'Buy More', path: '/courses', icon: 'ShoppingCart', badge: 'NEW' },
    { label: 'Exam Site', path: '/student/exams', icon: 'PencilRuler' },
  ];
}
