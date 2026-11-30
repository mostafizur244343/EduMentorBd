import { Component } from '@angular/core';
import { IconComponent } from '../../../shared/icon/icon.component';
import { IconName } from '../../../shared/icon/icons';

interface PrivacySection {
  title: string;
  icon: IconName;
  content: string;
}

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './privacy.component.html',
})
export class PrivacyComponent {
  protected readonly lastUpdated = 'February 25, 2026';

  protected readonly sections: PrivacySection[] = [
    {
      title: 'Information Collection',
      icon: 'Fingerprint',
      content:
        'We collect information you provide directly to us when you create an account, enroll in a course, or communicate with us. This may include your name, email, phone number, and payment information.',
    },
    {
      title: 'Data Security',
      icon: 'Lock',
      content:
        'We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access, disclosure, alteration, and destruction.',
    },
    {
      title: 'Usage of Data',
      icon: 'ShieldAlert',
      content:
        'We use the information we collect to provide, maintain, and improve our services, and to communicate with you about your account and our offerings.',
    },
  ];
}
