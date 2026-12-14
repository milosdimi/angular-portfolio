import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';
import { routes } from './app.routes';

/**
 * Hydration (reuse the prerendered HTML instead of rendering again) only makes sense
 * if the page really was prerendered. `ng serve` delivers an empty page -> without this
 * check Angular warns NG0505 in development. Prerendered pages contain <script id="ng-state">.
 */
const isPrerenderedPage = typeof document !== 'undefined' && !!document.getElementById('ng-state');

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withFetch()),
    ...(isPrerenderedPage ? [provideClientHydration()] : []),
  ],
};
