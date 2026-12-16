import { Component, Input } from '@angular/core';

/** Shimmering placeholder rows used while data loads. */
@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  templateUrl: './skeleton-loader.component.html',
  styleUrl: './skeleton-loader.component.css',
})
export class SkeletonLoaderComponent {
  /** Number of placeholder rows. */
  @Input() rows = 4;
  /** Row height in pixels. */
  @Input() height = 18;

  /** Row indexes used by the template loop. */
  get rowIndexes(): number[] {
    return Array.from({ length: this.rows }, (_, index) => index);
  }
}
