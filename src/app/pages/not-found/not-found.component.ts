import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../shared/i18n/translate.pipe';

/**
 * Shown for unknown URLs. Prerendered as 404.html, the server sends it
 * with a real 404 status (see .htaccess -> ErrorDocument).
 */
@Component({
    selector: 'app-not-found',
    imports: [RouterLink, TranslatePipe],
    templateUrl: './not-found.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './not-found.component.scss'
})
export class NotFoundComponent {}
