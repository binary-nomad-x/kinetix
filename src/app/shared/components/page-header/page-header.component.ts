import { Component, Input } from '@angular/core';

/** Shared page title, subtitle, breadcrumb trail, and action slot. */
@Component({
  selector: 'app-page-header',
  standalone: true,
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.css',
})
export class PageHeaderComponent {
  /** Page heading. */
  @Input() title = '';
  /** Optional supporting text. */
  @Input() subtitle = '';
  /** Breadcrumb labels shown above the title. */
  @Input() breadcrumbs: string[] = [];
}
