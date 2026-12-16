import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { AuthActions } from '@features/auth';
import { NotificationService } from '@core/services';
import { Subscription } from 'rxjs';

/** Mock login screen for the guarded admin area. */
@Component({
  selector: 'app-admin-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule],
  templateUrl: './login.page.html',
  styles: [
    `
      .wrap { display: grid; place-items: center; min-height: 100vh; background: #f3f4f6; }
      mat-card { width: min(380px, 92vw); padding: 1.5rem; }
      form { display: grid; gap: 1rem; margin-top: 1rem; }
      .hint { color: #6b7280; font-size: .8rem; margin-top: 1rem; }
    `,
  ],
})
export class AdminLoginPage {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly actions$ = inject(Actions);
  private readonly notify = inject(NotificationService);
  private readonly subscription: Subscription;

  /** Target URL restored after a successful login. */
  private readonly returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/admin';

  /** Email/password form. */
  readonly form = new FormBuilder().nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    this.subscription = this.actions$.pipe(ofType(AuthActions.loginSuccess)).subscribe(() => {
      this.notify.success('Signed in');
      void this.router.navigateByUrl(this.returnUrl);
    });
    this.subscription.add(
      this.actions$.pipe(ofType(AuthActions.loginFailure)).subscribe(() => {
        this.notify.error('Invalid credentials');
      }),
    );
  }

  /** Dispatches the login action. */
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.store.dispatch(AuthActions.login({ email, password }));
  }
}
