import { Component } from '@angular/core';
import { IconComponent } from '../../../shared/icon/icon.component';

interface TermsSection {
  title: string;
  content: string;
}

@Component({
  selector: 'app-terms',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './terms.component.html',
})
export class TermsComponent {
  protected readonly lastUpdated = 'February 25, 2026';

  protected readonly sections: TermsSection[] = [
    {
      title: '1. Agreement to Terms',
      content:
        'By accessing or using EduMentorBD, you agree to be bound by these Terms and Conditions and our Privacy Policy. If you do not agree, please do not use our services.',
    },
    {
      title: '2. Use of License',
      content:
        'Permission is granted to temporarily access the materials on EduMentorBD for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title.',
    },
    {
      title: '3. Disclaimer',
      content:
        "The materials on EduMentorBD's website are provided on an 'as is' basis. EduMentorBD makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability.",
    },
    {
      title: '4. Limitations',
      content:
        'In no event shall EduMentorBD or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials.',
    },
  ];
}
