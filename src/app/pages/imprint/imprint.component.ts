import { Location, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '../../shared/i18n/translate.pipe';

@Component({
    selector: 'app-impressum',
    imports: [TranslatePipe],
    templateUrl: './imprint.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './imprint.component.scss'
})
export class ImpressumComponent implements OnInit {
  year = new Date().getFullYear();
  email = 'dm@dimit.cc';

  constructor(
    private location: Location,
    private router: Router
  ) {}

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  ngOnInit(): void {
    // no window while prerendering
    if (this.isBrowser) {
      window.scrollTo({ top: 0, left: 0 });
    }
  }

  goBack(): void {
    if (window.history.length > 1) {
      this.location.back();
      return;
    }
    this.router.navigateByUrl('/');
  }
}
