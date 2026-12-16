import { provideServerRendering } from '@angular/ssr';
import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideClientHydration, withNoIncrementalHydration } from '@angular/platform-browser';
import { appConfig } from './app.config';

/** Browser config + server rendering (only used by the prerender build). */
const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    // always on while prerendering -> writes the hydration data into the HTML
    provideClientHydration(withNoIncrementalHydration()),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
