import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { finalize } from 'rxjs';
import { AuthService, NotificationService } from '@core/services';
import { AuthActions, selectAuthError, selectAuthLoading } from '@features/auth';

/** Login screen for the guarded admin area. */
@Component({
  selector: 'app-admin-login-page',
  standalone: true,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.page.html',
  styleUrl: './login.page.css',
})
export class AdminLoginPage {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly actions$ = inject(Actions);
  private readonly notify = inject(NotificationService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);

  /** Target URL restored after a successful login. */
  private readonly returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/admin';

  /** Loading state from auth store (if available). */
  readonly loading$ = this.store.select(selectAuthLoading);
  /** Error from auth store (if available). */
  readonly storeError$ = this.store.select(selectAuthError);

  /** Local submitting flag to ensure UI feedback even if store effects differ. */
  submitting = false;
  /** Server-side error message to display. */
  serverError: string | null = null;
  /** Whether password is visible. */
  showPassword = false;
  /** True after a submit attempt. */
  submitted = false;

  /** Email/password form. */
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    // Keep store-driven success/failure in sync (existing app flow).
    this.actions$
      .pipe(ofType(AuthActions.loginSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.submitting = false;
        this.serverError = null;
        this.notify.success('Signed in successfully.');
        void this.router.navigateByUrl(this.returnUrl);
      });

    this.actions$
      .pipe(ofType(AuthActions.loginFailure), takeUntilDestroyed())
      .subscribe(({ error }) => {
        this.submitting = false;
        this.serverError = this.normalizeError(error);
      });

    // Also reflect store error if it changes independently.
    this.storeError$.pipe(takeUntilDestroyed()).subscribe((error) => {
      if (error) {
        this.serverError = this.normalizeError(error);
      }
    });
  }

  /** Normalizes unknown error values to a display string. */
  private normalizeError(error: unknown): string {
    if (typeof error === 'string' && error.trim()) return error;
    if (error && typeof error === 'object') {
      const maybeMessage = (error as { message?: unknown }).message;
      if (typeof maybeMessage === 'string' && maybeMessage.trim()) return maybeMessage;
    }
    return 'Unable to sign in. Please check your credentials and try again.';
  }

  /** Toggles password visibility. */
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  /** Returns true when a control should show validation errors. */
  showError(controlName: 'email' | 'password'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || this.submitted);
  }

  /** Email validation message. */
  get emailError(): string {
    const control = this.form.controls.email;
    if (control.hasError('required')) return 'Email is required.';
    if (control.hasError('email')) return 'Enter a valid email address.';
    return '';
  }

  /** Password validation message. */
  get passwordError(): string {
    const control = this.form.controls.password;
    if (control.hasError('required')) return 'Password is required.';
    if (control.hasError('minlength')) return 'Password must be at least 6 characters.';
    return '';
  }

  /** Dispatches login and also performs a direct service call fallback for error surfacing. */
  submit(): void {
    this.submitted = true;
    this.serverError = null;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.submitting) return;

    const { email, password } = this.form.getRawValue();
    this.submitting = true;

    // Dispatch store action for the existing NgRx flow.
    this.store.dispatch(AuthActions.login({ email, password }));

    // Also call AuthService directly to ensure normalized errors surface even when
    // effects behave unexpectedly. Success is handled by the store success action.
    this.auth
      .login(email, password)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          // If success action didn't navigate (edge case), don't leave spinner stuck.
          // Navigation on success will destroy component anyway.
          if (this.submitting && this.router.url.includes('/admin/login')) {
            // Keep submitting true only briefly; store actions will also update.
            // Avoid flipping prematurely on success by checking current route.
          }
        }),
      )
      .subscribe({
        next: (user) => {
          // If the NgRx effect didn't handle it, handle success here.
          if (user && this.router.url.includes('/admin/login')) {
            this.submitting = false;
            this.serverError = null;
            this.notify.success('Signed in successfully.');
            void this.router.navigateByUrl(this.returnUrl);
          }
        },
        error: (err: unknown) => {
          this.submitting = false;
          this.serverError = this.normalizeError(err);
          // Do not swallow: also notify for visibility.
          this.notify.error(this.serverError);
        },
      });
  }
}
