import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ICONS, IconName } from './icons';

/**
 * Lucide icon by name — same names as lucide-react in the React app.
 * Usage: <app-icon name="GraduationCap" [size]="24" class="text-white" />
 */
@Component({
  selector: 'app-icon',
  standalone: true,
  template: `<span [innerHTML]="svg()" class="inline-flex shrink-0 items-center justify-center leading-none"></span>`,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input(20);

  private readonly sanitizer = inject(DomSanitizer);

  protected readonly svg = computed(() => {
    const node = ICONS[this.name()] ?? [];
    const inner = node
      .map(([tag, attrs]) => {
        const attrStr = Object.entries(attrs)
          .map(([k, v]) => `${k}="${v}"`)
          .join(' ');
        return `<${tag} ${attrStr}></${tag}>`;
      })
      .join('');
    const size = this.size();
    return this.sanitizer.bypassSecurityTrustHtml(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`,
    );
  });
}
