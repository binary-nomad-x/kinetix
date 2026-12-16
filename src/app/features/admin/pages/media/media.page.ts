import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { NotificationService } from '@core/services';
import { ConfirmDialogComponent, EmptyStateComponent, PageHeaderComponent } from '@shared/components';
import { MediaItem } from '@features/media';
import { MediaActions, selectAllMedia } from '@features/media';

/** Mock media library grid with simulated uploads. */
@Component({
  selector: 'app-admin-media-page',
  standalone: true,
  imports: [AsyncPipe, DatePipe, MatButtonModule, MatIconModule, EmptyStateComponent, PageHeaderComponent],
  templateUrl: './media.page.html',
  styles: [
    `
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; }
      .item { border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
      img { width: 100%; height: 120px; object-fit: cover; display: block; }
      .meta { padding: .5rem; font-size: .8rem; color: #6b7280; }
      .note { color: #6b7280; font-size: .85rem; }
    `,
  ],
})
export class AdminMediaPage {
  private readonly store = inject(Store);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);
  /** Media items from the entity slice. */
  readonly media$ = this.store.select(selectAllMedia);

  constructor() {
    this.store.dispatch(MediaActions.loadMedia());
  }

  /** Simulates an upload by URL (real storage is pending). */
  addUrl(event: Event): void {
    const url = (event.target as HTMLInputElement).value.trim();
    if (!url) return;
    const item: MediaItem = {
      id: `media-${Date.now()}`,
      url,
      filename: url.split('/').pop() ?? 'asset',
      alt: '',
      size: 0,
      mime: 'image/*',
      uploaded_by: 'user-01',
      created_at: new Date().toISOString(),
    };
    this.store.dispatch(MediaActions.createMedia({ item }));
    this.notify.success('Media added');
    (event.target as HTMLInputElement).value = '';
  }

  /** Confirms and dispatches a media deletion. */
  confirmDelete(item: MediaItem): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete media', message: `Delete “${item.filename}”?`, confirmLabel: 'Delete' },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      this.store.dispatch(MediaActions.deleteMedia({ id: item.id }));
      this.notify.success('Media deleted');
    });
  }
}
