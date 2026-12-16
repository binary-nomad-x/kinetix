import { TitleCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatTableModule } from '@angular/material/table';

/** Value types supported in a data-table cell. */
export type TableCell = string | number | boolean | null | undefined;

/** Reusable, presentational paginated-ready table driven by inputs. */
@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [MatTableModule, TitleCasePipe],
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.css',
})
export class DataTableComponent {
  /** Column keys to render, in order. */
  @Input() columns: string[] = [];
  /** Row records keyed by column name. */
  @Input() rows: Record<string, TableCell>[] = [];
  /** Message rendered when there are no rows. */
  @Input() emptyMessage = 'No records found.';
  /** Emits the row a user clicks. */
  @Output() readonly rowSelected = new EventEmitter<Record<string, TableCell>>();

  /** Formats a cell value for display. */
  display(row: Record<string, TableCell>, column: string): string {
    const value = row[column];
    return value === null || value === undefined || value === '' ? '—' : String(value);
  }
}
