import { Component, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '../../shared/i18n/translate.pipe';
import { TranslationService } from '../../shared/i18n/translation.service';
import { AnimateOnScrollDirective } from '../directives/animate-on-scroll.directive';

@Component({
    selector: 'app-header',
    imports: [RouterLink, TranslatePipe, AnimateOnScrollDirective],
    templateUrl: './header.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './header.component.scss'
})
export class HeaderComponent {
  menuOpen = false;
  isScrolled = false;

  constructor(private router: Router, private i18n: TranslationService) {}

  /** Adds a blurred background as soon as the page is scrolled. */
  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled = window.scrollY > 10;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
    document.body.style.overflow = this.menuOpen ? 'hidden' : '';
  }

  goHome(): void {
    this.closeMenu();

    if (this.router.url !== '/') {
      this.router.navigateByUrl('/').then(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  setLang(lang: 'de' | 'en'): void {
    this.i18n.setLang(lang);
  }

  get currentLang(): string {
    return this.i18n.currentLang;
  }

  closeMenu(): void {
    this.menuOpen = false;
    document.body.style.overflow = '';
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    this.closeMenu();
  }
}
