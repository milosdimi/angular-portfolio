/**
 * After `ng build` (with prerendering) Angular writes sub pages as folders:
 *   dist/portfolio/browser/impressum/index.html
 * On the hosting a request to /impressum would then be redirected to /impressum/
 * (trailing slash) - which does not match the canonical URL.
 *
 * This script turns every prerendered folder page into a flat file:
 *   impressum/index.html  ->  impressum.html
 * and .htaccess serves /impressum from impressum.html (no redirect).
 */
import { existsSync, readFileSync, renameSync, rmdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist/portfolio';
const BROWSER = join(DIST, 'browser');

// Angular 17/18: { "routes": ["/", "/impressum"] }
// Angular 19+:   { "routes": { "/": {}, "/impressum": {} } }
const parsed = JSON.parse(readFileSync(join(DIST, 'prerendered-routes.json'), 'utf-8')).routes;
const routes = Array.isArray(parsed) ? parsed : Object.keys(parsed);

// Angular 19+ also writes a client-only fallback page. Not needed:
// every page is prerendered, unknown URLs get 404.html (see .htaccess)
const csrFallback = join(BROWSER, 'index.csr.html');
if (existsSync(csrFallback)) {
  rmSync(csrFallback);
  console.log('flatten-prerender: removed index.csr.html');
}

for (const route of routes) {
  if (route === '/') continue; // home stays browser/index.html

  const name = route.replace(/^\/+|\/+$/g, '');
  const folder = join(BROWSER, name);
  const source = join(folder, 'index.html');
  const target = join(BROWSER, `${name}.html`);

  if (!existsSync(source)) {
    console.error(`flatten-prerender: ${source} not found`);
    process.exit(1);
  }

  renameSync(source, target);
  if (readdirSync(folder).length === 0) rmdirSync(folder);
  console.log(`flatten-prerender: ${route} -> ${name}.html`);
}
