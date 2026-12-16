import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { AnimateOnScrollDirective } from '../../../../shared/directives/animate-on-scroll.directive';

@Component({
    selector: 'app-contact',
    imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslatePipe, AnimateOnScrollDirective],
    templateUrl: './contact.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './contact.component.scss'
})
export class ContactComponent {
  isSubmitting = false;
  submitState: 'idle' | 'success' | 'error' | 'tooMany' = 'idle';

  /** Spam protection: time of the first interaction with the form (see sendMail.php) */
  private startedAt: number | null = null;
  private readonly emailTldPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email, Validators.pattern(this.emailTldPattern)]],
    message: ['', [Validators.required, Validators.minLength(10)]],
    privacy: [false, [Validators.requiredTrue]],
    /** honeypot: invisible for people, bots often fill it -> server silently drops the mail */
    website: [''],
  });

  constructor(private fb: FormBuilder, private http: HttpClient) {}

  /** first focus inside the form starts the "how long did it take" timer */
  markStarted(): void {
    this.startedAt ??= Date.now();
  }

  isInvalid(field: 'name' | 'email' | 'message' | 'privacy'): boolean {
    const ctrl = this.form.get(field);
    return !!ctrl && ctrl.invalid && ctrl.touched;
  }

  submit(): void {
    this.form.patchValue({
      name: this.form.value.name?.trim() ?? '',
      email: this.form.value.email?.trim() ?? '',
      message: this.form.value.message?.trim() ?? '',
    });

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitState = 'idle';

    const payload = {
      name: this.form.value.name,
      email: this.form.value.email,
      message: this.form.value.message,
      website: this.form.value.website ?? '',
      // ms between first interaction and sending (bots are much faster than people)
      elapsed: this.startedAt ? Date.now() - this.startedAt : 0,
    };

    this.http.post<{ ok: boolean }>('https://dimit.cc/api/sendMail.php', payload)
      .subscribe({
        next: (res) => {
          if (res?.ok) {
            this.submitState = 'success';
            this.form.reset({ privacy: false, website: '' });
            this.startedAt = null;
          } else {
            this.submitState = 'error';
          }
          this.isSubmitting = false;
        },
        error: (err: HttpErrorResponse) => {
          // 429 = too many messages from this IP within one hour
          this.submitState = err.status === 429 ? 'tooMany' : 'error';
          this.isSubmitting = false;
        }
      });
  }
}
