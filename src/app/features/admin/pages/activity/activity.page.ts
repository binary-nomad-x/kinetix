import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { Observable } from 'rxjs';
import { ActivityEntry, ActivityRepository } from '@features/activity';
import { EmptyStateComponent, PageHeaderComponent } from '@shared/components';

/** Read-only audit trail rendered from the seeded activity log. */
@Component({
  selector: 'app-admin-activity-page',
  standalone: true,
  imports: [AsyncPipe, DatePipe, MatIconModule, MatListModule, EmptyStateComponent, PageHeaderComponent],
  templateUrl: './activity.page.html',
  styles: [
    `
      mat-list-item { border-bottom: 1px solid #e5e7eb; }
      time { color: #6b7280; font-size: .8rem; }
    `,
  ],
})
export class AdminActivityPage {
  private readonly repository = inject(ActivityRepository);
  /** Newest-first log entries. */
  readonly entries$: Observable<ActivityEntry[]> = this.repository.getEntries();
}
