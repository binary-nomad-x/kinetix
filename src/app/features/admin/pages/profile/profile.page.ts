import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { catchError, map, of, startWith } from 'rxjs';
import { AuthService } from '@core/services';
import { EmptyStateComponent, PageHeaderComponent, StatusBadgeComponent } from '@shared/components';
import { ImageFallbackDirective } from '@shared/directives/image-fallback.directive';
import { selectCurrentUser } from '@features/auth';
import { User } from '@features/users';

/** View model for the profile page. */
interface ProfileViewModel {
  loading: boolean;
  error: string | null;
  user: User | null;
}

/** Read-only profile of the signed-in user with safe fallbacks. */
@Component({
  selector: 'app-admin-profile-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    EmptyStateComponent,
    ImageFallbackDirective,
    PageHeaderComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './profile.page.html',
  styleUrl: './profile.page.css',
})
export class AdminProfilePage {
  private readonly store = inject(Store);
  private readonly auth = inject(AuthService);

  /**
   * Current user from the auth slice, with fallback to AuthService snapshot/observable.
   * The page is read-only because no real profile update store/service pathway exists.
   */
  readonly vm$ = this.store.select(selectCurrentUser).pipe(
    map((user) => ({ loading: false, error: null, user: user ?? this.auth.getCurrentUserSnapshot() })),
    startWith({ loading: true, error: null, user: this.auth.getCurrentUserSnapshot() } as ProfileViewModel),
    catchError((err: unknown) =>
      of({
        loading: false,
        error: this.normalizeError(err),
        user: this.auth.getCurrentUserSnapshot(),
      } as ProfileViewModel),
    ),
  );

  /** Normalizes errors to a display message. */
  private normalizeError(error: unknown): string {
    if (typeof error === 'string' && error.trim()) return error;
    if (error && typeof error === 'object') {
      const message = (error as { message?: unknown }).message;
      if (typeof message === 'string' && message.trim()) return message;
    }
    return 'Unable to load your profile right now.';
  }

  /** Returns the user's initial for avatar fallback. */
  initial(user: User | null): string {
    const name = user?.name?.trim();
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  /** Returns a display-friendly bio. */
  bioText(user: User): string {
    return user.bio?.trim() || 'No bio has been added yet.';
  }
}
