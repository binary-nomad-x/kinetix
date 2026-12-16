import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Store } from '@ngrx/store';
import { PageHeaderComponent } from '@shared/components';
import { selectCurrentUser } from '@features/auth';

/** Read-only profile of the signed-in mock user. */
@Component({
  selector: 'app-admin-profile-page',
  standalone: true,
  imports: [AsyncPipe, DatePipe, MatCardModule, PageHeaderComponent],
  templateUrl: './profile.page.html',
  styles: [
    `
      mat-card { max-width: 480px; }
      dl { display: grid; grid-template-columns: auto 1fr; gap: .4rem 1rem; margin: 0; }
      dt { color: #6b7280; }
    `,
  ],
})
export class AdminProfilePage {
  private readonly store = inject(Store);
  /** Current user from the auth slice. */
  readonly user$ = this.store.select(selectCurrentUser);
}
