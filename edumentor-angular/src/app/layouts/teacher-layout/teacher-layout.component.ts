import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent, SidebarItem } from '../../shared/sidebar/sidebar.component';

@Component({
  selector: 'app-teacher-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent],
  templateUrl: './teacher-layout.component.html',
})
export class TeacherLayoutComponent {
  protected readonly navItems: SidebarItem[] = [
    { label: 'Dashboard', path: '/teacher/dashboard', icon: 'LayoutDashboard' },
    { label: 'My Courses', path: '/teacher/courses', icon: 'BookOpen' },
    { label: 'Create Course', path: '/teacher/create', icon: 'PlusCircle' },
    { label: 'Students', path: '/teacher/students', icon: 'Users' },
    { label: 'Manage Exams', path: '/teacher/exams', icon: 'ClipboardList' },
    { label: 'Profile', path: '/teacher/profile', icon: 'UserCircle' },
  ];
}
