import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/** Newsletter sign-up form with a local success message. */
@Component({
  selector: 'app-newsletter-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './newsletter-form.component.html',
  styleUrl: './newsletter-form.component.css',
})
export class NewsletterFormComponent {
  /** Reactive form for the subscriber email. */
  readonly form = new FormBuilder().nonNullable.group({ email: ['', [Validators.required, Validators.email]] });
  /** Confirmation shown after a simulated subscription. */
  subscribed = false;

  /** Records a subscription when the form is valid. */
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.subscribed = true;
    this.form.reset({ email: '' });
  }
}
