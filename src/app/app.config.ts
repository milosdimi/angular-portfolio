import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideClientHydration, withNoIncrementalHydration } from '@angular/platform-browser';
import { routes } from './app.routes';

/**
 * Hydration (reuse the prerendered HTML instead of rendering again) only makes sense
 * if the page really was prerendered. `ng serve` delivers an empty page -> without this
 * check Angular warns NG0505 in development. Prerendered pages contain <script id="ng-state">.
 */
const isPrerenderedPage = typeof document !== 'undefined' && !!document.getElementById('ng-state');

export const appConfig: ApplicationConfig = {
  providers: [
    // Angular 21+ is "zoneless" by default. This app relies on zone.js (e.g. FAQ autoplay with
    // setInterval, contact form state after the HTTP answer) -> keep the classic change detection.
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    ...(isPrerenderedPage ? [provideClientHydration(withNoIncrementalHydration())] : []),
  ],
};
