import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import de from '../../../assets/i18n/de.json';
import en from '../../../assets/i18n/en.json';

type Lang = 'de' | 'en';
type Translations = Record<string, any>;

/**
 * Translations are bundled (imported), not loaded via HTTP:
 * - prerendering (build without browser/server) can render the real texts
 * - no short flash of raw keys like "hero.kicker" on page load
 */
const TRANSLATIONS: Record<Lang, Translations> = { de, en };

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly langSubject = new BehaviorSubject<Lang>('de');
  readonly lang$ = this.langSubject.asObservable();
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);

    // localStorage only exists in the browser (prerendering always uses German)
    const saved = this.isBrowser ? localStorage.getItem('lang') : null;
    this.setLang(saved === 'en' ? 'en' : 'de');
  }

  get currentLang(): Lang {
    return this.langSubject.value;
  }

  setLang(lang: Lang): void {
    if (this.langSubject.value !== lang) {
      this.langSubject.next(lang);
    }
    if (this.isBrowser) {
      localStorage.setItem('lang', lang);
      document.documentElement.lang = lang === 'de' ? 'de-AT' : 'en';
    }
  }

  t(key: string): string {
    if (!key) {
      return '';
    }

    const value = key
      .split('.')
      .reduce((acc, part) => (acc ? acc[part] : undefined), TRANSLATIONS[this.currentLang]);
    return typeof value === 'string' ? value : key;
  }
}
