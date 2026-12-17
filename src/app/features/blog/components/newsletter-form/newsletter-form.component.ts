import { Component, inject, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Subscription } from 'rxjs';
import { toErrorMessage } from '@shared/utils';
import { NewsletterRepository } from '../../services';

/** Newsletter sign-up form with loading, success, and error states. */
@Component({
  selector: 'app-newsletter-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './newsletter-form.component.html',
  styleUrl: './newsletter-form.component.css',
})
export class NewsletterFormComponent implements OnDestroy {
  private readonly repository = inject(NewsletterRepository);
  private subscription?: Subscription;

  /** Reactive form for the subscriber email. */
  readonly form = new FormBuilder().nonNullable.group({ email: ['', [Validators.required, Validators.email]] });
  /** Confirmation shown after a successful subscription. */
  subscribed = false;
  /** True while the request is in flight. */
  submitting = false;
  /** Server/validation error message. */
  error = '';

  /** Records a subscription when the form is valid. */
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting = true;
    this.error = '';
    this.subscribed = false;
    this.subscription?.unsubscribe();
    this.subscription = this.repository.subscribe(this.form.controls.email.value.trim()).subscribe({
      next: () => {
        this.submitting = false;
        this.subscribed = true;
        this.form.reset({ email: '' });
      },
      error: (error: unknown) => {
        this.submitting = false;
        this.error = toErrorMessage(error, 'Subscription failed. Please try again.');
      },
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
