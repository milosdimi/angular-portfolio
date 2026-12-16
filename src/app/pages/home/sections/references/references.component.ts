import { Component, DestroyRef, afterNextRender, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { AnimateOnScrollDirective } from '../../../../shared/directives/animate-on-scroll.directive';

/**
 * "Frequently asked questions" carousel (former references section).
 * Texts live in i18n under faq.items.<index>.{tag,q,a}.
 * The same questions are also in index.html as FAQPage JSON-LD.
 *
 * Every card contains ALL questions stacked on top of each other (only the current one is visible),
 * so each card is always as high as the longest answer -> the page does not jump while switching.
 */
@Component({
    selector: 'app-references',
    imports: [CommonModule, TranslatePipe, AnimateOnScrollDirective],
    templateUrl: './references.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './references.component.scss'
})
export class ReferencesComponent {
  /** i18n keys of the questions, e.g. "faq.items.0" (+ ".q" / ".a" / ".tag") */
  readonly items: string[] = Array.from({ length: 7 }, (_, i) => `faq.items.${i}`);

  /** time per card for the automatic switching */
  private readonly autoplayMs = 6000;

  activeIndex = 0;

  /** true while the mouse is over the carousel or it has keyboard focus */
  private paused = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private autoplayEnabled = false;

  constructor() {
    const destroyRef = inject(DestroyRef);

    // Browser only (not while prerendering) and only if the user does not prefer reduced motion
    afterNextRender(() => {
      this.autoplayEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.restartAutoplay();
    });

    destroyRef.onDestroy(() => this.stopAutoplay());
  }

  prev(): void {
    this.activeIndex = (this.activeIndex - 1 + this.items.length) % this.items.length;
    this.restartAutoplay();
  }

  next(): void {
    this.activeIndex = (this.activeIndex + 1) % this.items.length;
    this.restartAutoplay();
  }

  goTo(i: number): void {
    this.activeIndex = i;
    this.restartAutoplay();
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  get leftIndex(): number {
    return (this.activeIndex - 1 + this.items.length) % this.items.length;
  }

  get rightIndex(): number {
    return (this.activeIndex + 1) % this.items.length;
  }

  /** start the timer again, so a manual click always gets the full time per card */
  private restartAutoplay(): void {
    this.stopAutoplay();
    if (!this.autoplayEnabled) return;
    this.timer = setInterval(() => {
      // not while hovered/focused and not while the browser tab is hidden
      if (this.paused || document.hidden) return;
      this.activeIndex = (this.activeIndex + 1) % this.items.length;
    }, this.autoplayMs);
  }

  private stopAutoplay(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
