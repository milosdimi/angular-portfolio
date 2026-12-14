import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { ImpressumComponent } from './pages/imprint/imprint.component';
import { PrivacyComponent } from './pages/privacy/privacy.component';
import { SeoData } from './shared/seo/seo.service';

/** Title + description per page, applied by SeoService (incl. canonical & Open Graph) */
const SEO: Record<'home' | 'imprint' | 'privacy', SeoData> = {
  home: {
    title: 'Milos Dimitrijevic | Fullstack Developer',
    description:
      'Fullstack Developer aus Kufstein – Angular & TypeScript im Frontend, Python, Django REST Framework & Docker im Backend.',
  },
  imprint: {
    title: 'Impressum | Milos Dimitrijevic',
    description: 'Impressum und Kontaktangaben von Milos Dimitrijevic, Fullstack Developer aus Kufstein, Tirol.',
  },
  privacy: {
    title: 'Datenschutz | Milos Dimitrijevic',
    description:
      'Datenschutzerklärung von dimit.cc: welche Daten beim Kontaktformular verarbeitet werden – keine Cookies, kein Tracking.',
  },
};

export const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full', data: { seo: SEO.home } },
  { path: 'impressum', component: ImpressumComponent, data: { seo: SEO.imprint } },
  { path: 'datenschutz', component: PrivacyComponent, data: { seo: SEO.privacy } },
  { path: '**', redirectTo: '' },
];
