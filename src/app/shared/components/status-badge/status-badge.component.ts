import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** Small coloured badge for post, comment and user statuses. */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.css',
})
export class StatusBadgeComponent {
  /** Status value used for styling and text. */
  @Input() status: string | null | undefined = 'draft';

  /** Kebab-case status class suffix. */
  get normalized(): string {
    return (this.status || 'unknown').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  }

  /** Human-readable label. */
  get label(): string {
    const raw = (this.status || 'unknown').replace(/[_-]+/g, ' ');
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }

  /** Material icon paired with the status. */
  get icon(): string {
    const icons: Record<string, string> = {
      published: 'check_circle',
      approved: 'check_circle',
      active: 'check_circle',
      draft: 'edit_note',
      scheduled: 'schedule',
      archived: 'inventory_2',
      pending: 'hourglass_top',
      rejected: 'block',
      spam: 'report',
      suspended: 'pause_circle',
      inactive: 'remove_circle',
      admin: 'shield',
      editor: 'edit',
      author: 'edit_note',
    };
    return icons[this.normalized] ?? 'label';
  }
}
