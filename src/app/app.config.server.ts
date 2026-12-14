import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';

/** Browser config + server rendering (only used by the prerender build). */
const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    // always on while prerendering -> writes the hydration data into the HTML
    provideClientHydration(),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
