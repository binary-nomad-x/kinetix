import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

/** Accent colour families available on a stat card. */
export type StatTone = 'primary' | 'success' | 'warning' | 'danger' | 'info';

/** Dashboard metric card with optional trend indicator. */
@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [MatCardModule, MatIconModule],
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.css',
})
export class StatCardComponent {
  /** Metric label. */
  @Input() label = '';
  /** Metric value. */
  @Input() value: string | number = 0;
  /** Material icon name. */
  @Input() icon = 'bar_chart';
  /** Optional trend text such as "+12% this month". */
  @Input() trend = '';
  /** Visual direction of the trend. */
  @Input() trendDirection: 'up' | 'down' | 'neutral' = 'neutral';
  /** Colour accent. */
  @Input() tone: StatTone = 'primary';
  /** Optional supporting caption. */
  @Input() hint = '';
}
