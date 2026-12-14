import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { config } from './app/app.config.server';

/** Entry for prerendering: renders the routes to static HTML at build time. */
const bootstrap = () => bootstrapApplication(AppComponent, config);

export default bootstrap;
