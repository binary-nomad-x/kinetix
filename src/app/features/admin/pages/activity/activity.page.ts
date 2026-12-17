import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { catchError, map, of, startWith } from 'rxjs';
import { ActivityEntry, ActivityRepository } from '@features/activity';
import { EmptyStateComponent, PageHeaderComponent } from '@shared/components';

interface ActivityView {
  loading: boolean;
  error: string | null;
  entries: ActivityEntry[];
}

/** Read-only audit trail rendered from the activity log. */
@Component({
  selector: 'app-admin-activity-page',
  standalone: true,
  imports: [AsyncPipe, DatePipe, MatIconModule, MatListModule, MatProgressBarModule, EmptyStateComponent, PageHeaderComponent],
  templateUrl: './activity.page.html',
  styles: [
    `
      .error-banner { display:flex; align-items:center; gap:.5rem; margin: 0 0 1rem; padding:.85rem 1rem; border:1px solid #fecaca; border-radius:10px; background:#fef2f2; color:#991b1b; }
      mat-list-item { border-bottom: 1px solid #e5e7eb; }
      time { color: #6b7280; font-size: .8rem; }
    `,
  ],
})
export class AdminActivityPage {
  private readonly repository = inject(ActivityRepository);

  /** Newest-first log entries with loading and error states. */
  readonly vm$ = this.repository.getEntries().pipe(
    map((entries) => ({ loading: false, error: null, entries } as ActivityView)),
    startWith({ loading: true, error: null, entries: [] } as ActivityView),
    catchError(() =>
      of({
        loading: false,
        error: 'Unable to load the activity log right now.',
        entries: [],
      } as ActivityView),
    ),
  );
}
