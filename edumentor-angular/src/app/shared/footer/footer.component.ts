import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, IconComponent],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  protected readonly year = new Date().getFullYear();
  protected readonly quickLinks: Array<{ label: string; path: string }> = [
    { label: 'Home', path: '/' },
    { label: 'Courses', path: '/courses' },
    { label: 'About Us', path: '/about-us' },
    { label: 'Contact', path: '/contact' },
    { label: 'Become a Teacher', path: '/become-a-teacher' },
  ];
  protected readonly supportLinks: Array<{ label: string; path: string }> = [
    { label: 'Help Center', path: '/help-center' },
    { label: 'Terms of Service', path: '/terms' },
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Refund Policy', path: '/refund-policy' },
    { label: 'Career', path: '/career' },
  ];
  protected readonly socialIcons: IconName[] = ['Facebook', 'Twitter', 'Instagram', 'Youtube'];
}
