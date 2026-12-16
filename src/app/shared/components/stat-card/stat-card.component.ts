import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

/** Dashboard metric card. */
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
  /** Optional trend text such as "+12%". */
  @Input() trend = '';
}
