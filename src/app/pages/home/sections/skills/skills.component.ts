import { Component, ElementRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { AnimateOnScrollDirective } from '../../../../shared/directives/animate-on-scroll.directive';

type SkillItem = {
  name: string;
  /** file name in assets/icons/tech (used as CSS mask) */
  icon: string;
  /** brand color, used on hover and for the idle glow */
  color: string;
  /** random idle-glow delay in seconds (set in constructor) */
  delay?: number;
};

type SkillGroup = {
  labelKey: string;
  items: SkillItem[];
};

/** Length of one idle-glow cycle in seconds (must match $glow-cycle in SCSS). */
const GLOW_CYCLE = 9;

@Component({
    selector: 'app-skills',
    imports: [TranslatePipe, AnimateOnScrollDirective],
    templateUrl: './skills.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './skills.component.scss'
})
export class SkillsComponent {
  showGrowthHint = false;
  /** Horizontal correction (px) so the growth hint never leaves the screen. */
  hintShift = 0;

  @ViewChild('growthHint') growthHint?: ElementRef<HTMLElement>;

  groups: SkillGroup[] = [
    {
      labelKey: 'skills.groups.frontend',
      items: [
        { name: 'HTML', icon: 'html.svg', color: '#E34F26' },
        { name: 'CSS', icon: 'css.svg', color: '#7C5CFF' },
        { name: 'JavaScript', icon: 'javascript.svg', color: '#F7DF1E' },
        { name: 'TypeScript', icon: 'typescript.svg', color: '#4A9BF0' },
        { name: 'Angular', icon: 'angular.svg', color: '#DD0031' },
        { name: 'Firebase', icon: 'firebase.svg', color: '#FFA000' },
        { name: 'Supabase', icon: 'supabase.svg', color: '#3FCF8E' },
      ],
    },
    {
      labelKey: 'skills.groups.backend',
      items: [
        { name: 'Python', icon: 'python.svg', color: '#4B8BBE' },
        { name: 'Django', icon: 'django.svg', color: '#44B78B' },
        { name: 'Django REST', icon: 'django-rest.svg', color: '#E04A4A' },
        { name: 'PostgreSQL', icon: 'postgresql.svg', color: '#4F8FE0' },
        { name: 'Redis', icon: 'redis.svg', color: '#FF4438' },
        { name: 'Docker', icon: 'docker.svg', color: '#2496ED' },
        { name: 'Linux', icon: 'linux.svg', color: '#FCC624' },
      ],
    },
    {
      labelKey: 'skills.groups.tools',
      items: [
        { name: 'REST API', icon: 'rest-api.svg', color: '#34D399' },
        { name: 'Git', icon: 'git.svg', color: '#F03C2E' },
        { name: 'n8n', icon: 'n8n.svg', color: '#FF91AC' },
        { name: 'Scrum', icon: 'scrum.svg', color: '#3DCFB6' },
      ],
    },
  ];

  /**
   * Shows the growth hint centered above its tile, but pushes it back
   * into the viewport if it would stick out left or right (e.g. first column on mobile).
   */
  openGrowthHint(): void {
    const hint = this.growthHint?.nativeElement;
    if (hint) {
      const margin = 12;
      const tile = hint.parentElement!.getBoundingClientRect();
      const width = hint.offsetWidth;
      const centeredLeft = tile.left + tile.width / 2 - width / 2;
      const maxLeft = window.innerWidth - margin - width;
      const clampedLeft = Math.min(Math.max(centeredLeft, margin), maxLeft);
      this.hintShift = Math.round(clampedLeft - centeredLeft);
    }
    this.showGrowthHint = true;
  }

  constructor() {
    // every tile gets its own random start -> icons light up in random order
    for (const group of this.groups) {
      for (const item of group.items) {
        item.delay = +(Math.random() * GLOW_CYCLE).toFixed(2);
      }
    }
  }
}
