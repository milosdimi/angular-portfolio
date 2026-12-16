import { isPlatformBrowser } from '@angular/common';
import { Directive, ElementRef, Renderer2, AfterViewInit, OnDestroy, Input, PLATFORM_ID, inject } from '@angular/core';

@Directive({
  selector: '[appAnimateOnScroll]',
  standalone: true
})
export class AnimateOnScrollDirective implements AfterViewInit, OnDestroy {
  @Input() threshold = 0.1;
  @Input() animationClass = 'in-view';

  private observer: IntersectionObserver | undefined;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngAfterViewInit() {
    // prerendering: no IntersectionObserver (the browser starts the animation later)
    if (!this.isBrowser) return;

    // no IntersectionObserver (very old browsers, unit tests in jsdom): just show the element
    if (typeof IntersectionObserver === 'undefined') {
      this.renderer.addClass(this.el.nativeElement, this.animationClass);
      return;
    }

    const options = {
      root: null,
      rootMargin: '0px',
      threshold: this.threshold
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.renderer.addClass(this.el.nativeElement, this.animationClass);
          this.observer?.unobserve(this.el.nativeElement);
        }
      });
    }, options);

    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}
