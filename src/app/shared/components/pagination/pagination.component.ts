import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';

/** Page navigation with a configurable page size. */
@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [MatButtonModule, MatFormFieldModule, MatIconModule, MatSelectModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css',
})
export class PaginationComponent {
  /** Current 1-based page. */
  @Input() page = 1;
  /** Items per page. */
  @Input() pageSize = 9;
  /** Total number of items. */
  @Input() total = 0;
  /** Available page sizes. */
  @Input() pageSizeOptions: number[] = [9, 18, 36];
  /** Emits a new page number. */
  @Output() readonly pageChange = new EventEmitter<number>();
  /** Emits a new page size. */
  @Output() readonly pageSizeChange = new EventEmitter<number>();

  /** Total number of pages. */
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }

  /** Page numbers to render. */
  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  /** Moves to a page, ignoring out-of-range values. */
  goTo(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.pageChange.emit(page);
  }

  /** Applies a new page size and resets to page one. */
  changePageSize(size: number): void {
    this.pageSizeChange.emit(size);
    this.pageChange.emit(1);
  }
}
