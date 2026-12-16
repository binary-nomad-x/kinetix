import { Component, Input } from '@angular/core';

/** Small coloured badge for post or comment status. */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.css',
})
export class StatusBadgeComponent {
  /** Status value used for styling and text. */
  @Input() status = 'draft';
}
