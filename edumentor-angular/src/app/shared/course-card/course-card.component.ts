import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Course } from '../../core/models';
import { getThumbnailUrl } from '../../core/utils';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [RouterLink, IconComponent],
  templateUrl: './course-card.component.html',
})
export class CourseCardComponent {
  readonly course = input.required<Course>();

  protected thumbnail(): string {
    const c = this.course();
    return getThumbnailUrl(c.thumbnailUrl || c.thumbnail);
  }
}
