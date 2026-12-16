import { isPlatformBrowser } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit, PLATFORM_ID, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { AnimateOnScrollDirective } from '../../../../shared/directives/animate-on-scroll.directive';

type Letter = { char: string; index: number };

/** Characters shown while a letter is "scrambling" (matrix effect). */
const GLYPHS = '01ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&@<>/=+*';
const randomGlyph = (): string => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

@Component({
    selector: 'app-hero',
    imports: [TranslatePipe, AnimateOnScrollDirective],
    templateUrl: './hero.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './hero.component.scss'
})
export class HeroComponent implements OnInit, OnDestroy {
  /** i18n keys (hero.marquee.*) shown in the two marquee rows */
  readonly marqueeItems = ['remote', 'role', 'based', 'open', 'clean', 'freelance', 'webdev'];
  /** each run repeats the items, so it is wider than any screen (no gaps up to ~3000px) */
  readonly marqueeRepeat = [0, 1];
  /** two identical runs per row -> seamless loop with translateX(-50%) */
  readonly marqueeRuns = [0, 1];
  /** Name split into words -> letters (words never break in the middle). */
  readonly words: Letter[][] = this.splitName('Milos Dimitrijevic');

  private readonly letterCount = this.words.flat().length;
  glyphs: string[] = this.words.flat().map((l) => l.char);
  resolved: boolean[] = new Array(this.letterCount).fill(true);

  private scrambleTimer?: ReturnType<typeof setInterval>;
  private scrambling = false;
  private reducedMotion = false;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Runs BEFORE the first change detection -> no NG0100 error. */
  ngOnInit(): void {
    // prerendering: no window and no timers -> the HTML simply contains the finished name
    if (!this.isBrowser) return;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scramble(400);
  }

  ngOnDestroy(): void {
    clearInterval(this.scrambleTimer);
  }

  /** Hover on the name plays the animation again. */
  replay(): void {
    if (!this.scrambling) this.scramble(0);
  }

  /**
   * Shows random glyphs, then locks the real letters one by one (left -> right).
   * Same logic as on dimit.at, only faster because the name is longer.
   */
  private scramble(delay: number): void {
    if (this.reducedMotion) return;

    this.scrambling = true;
    clearInterval(this.scrambleTimer);

    const start = performance.now() + delay;
    const lockAt = Array.from({ length: this.letterCount }, (_, i) => 450 + i * 90);
    const chars = this.words.flat().map((l) => l.char);

    this.resolved = chars.map(() => false);
    this.glyphs = chars.map(() => randomGlyph());

    this.scrambleTimer = setInterval(() => {
      const elapsed = performance.now() - start;
      if (elapsed < 0) return;

      this.resolved = lockAt.map((t) => elapsed >= t);
      this.glyphs = chars.map((c, i) => (this.resolved[i] ? c : randomGlyph()));

      if (this.resolved.every(Boolean)) {
        clearInterval(this.scrambleTimer);
        this.scrambling = false;
      }
    }, 55);
  }

  private splitName(name: string): Letter[][] {
    let index = 0;
    return name.split(' ').map((word) => [...word].map((char) => ({ char, index: index++ })));
  }

  @HostListener('window:mousemove', ['$event'])
  onWindowMove(e: MouseEvent): void {
    const hero = document.querySelector('.hero') as HTMLElement;
    if (!hero) return;

    const rect = hero.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    hero.style.setProperty('--mx', `${x}px`);
    hero.style.setProperty('--my', `${y}px`);
  }
}
