import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/** SEO data per route, set in app.routes.ts as data: { seo: { ... } } */
export interface SeoData {
  title: string;
  description: string;
  /** true = search engines should not list this page (e.g. 404) */
  noindex?: boolean;
}

const SITE_URL = 'https://dimit.cc';

/**
 * Keeps <title>, meta description, canonical and Open Graph / Twitter tags
 * in sync with the current route (otherwise every page would claim to be the home page).
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  /** Call once (AppComponent) to start listening to route changes. */
  init(): void {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.apply());
  }

  private apply(): void {
    const seo = this.deepestChild().snapshot.data['seo'] as SeoData | undefined;
    if (!seo) {
      return;
    }

    // path without query string and #fragment -> one clean URL per page
    const path = this.router.url.split(/[?#]/)[0];
    const url = SITE_URL + (path === '/' ? '/' : path);

    this.title.setTitle(seo.title);
    this.meta.updateTag({ name: 'description', content: seo.description });
    this.meta.updateTag({ property: 'og:title', content: seo.title });
    this.meta.updateTag({ property: 'og:description', content: seo.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ name: 'twitter:title', content: seo.title });
    this.meta.updateTag({ name: 'twitter:description', content: seo.description });
    this.meta.updateTag({ name: 'robots', content: seo.noindex ? 'noindex,follow' : 'index,follow' });

    if (seo.noindex) {
      // a page that should not be indexed has no "official" URL
      this.document.querySelector('link[rel="canonical"]')?.remove();
    } else {
      this.setCanonical(url);
    }
  }

  private deepestChild(): ActivatedRoute {
    let current = this.route;
    while (current.firstChild) {
      current = current.firstChild;
    }
    return current;
  }

  private setCanonical(url: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}
