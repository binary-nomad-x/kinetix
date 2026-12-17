import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { combineLatest, filter, map } from 'rxjs';
import { NotificationService } from '@core/services';
import {
  ConfirmDialogComponent,
  EmptyStateComponent,
  ImagePickerComponent,
  LoadingSpinnerComponent,
  PageHeaderComponent,
  PaginationComponent,
  SearchInputComponent,
  StatCardComponent,
} from '@shared/components';
import {
  MediaActions,
  MediaFilters,
  MediaItem,
  selectAllMedia,
  selectMediaError,
  selectMediaFilters,
  selectMediaLoading,
  selectMediaPagination,
} from '@features/media';

/** Rejects whitespace-only text while keeping a simple `required` error. */
function requiredText(control: AbstractControl): ValidationErrors | null {
  return String(control.value ?? '').trim() ? null : { required: true };
}

/** Combined view state for the media list. */
interface MediaListVm {
  items: MediaItem[];
  allTotal: number;
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
  search: string;
  type: string;
  totalSize: number;
}

/** Media library with local previews and form-driven metadata (no server upload). */
@Component({
  selector: 'app-admin-media-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTooltipModule,
    PageHeaderComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    PaginationComponent,
    SearchInputComponent,
    StatCardComponent,
    ImagePickerComponent,
  ],
  templateUrl: './media.page.html',
  styleUrl: './media.page.css',
})
export class AdminMediaPage {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);
  private readonly formBuilder = new FormBuilder();

  /** Media items from the entity slice. */
  readonly media$ = this.store.select(selectAllMedia);
  /** Filtered, paginated list state derived from the store. */
  readonly vm$ = combineLatest([
    this.media$,
    this.store.select(selectMediaLoading),
    this.store.select(selectMediaError),
    this.store.select(selectMediaFilters),
    this.store.select(selectMediaPagination),
  ]).pipe(
    map(
      ([items, loading, error, filters, pagination]): MediaListVm => {
        const matched = this.matching(items, filters);
        const total = matched.length;
        const pageSize = pagination.pageSize > 0 ? pagination.pageSize : 9;
        const lastPage = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.min(Math.max(1, pagination.page), lastPage);
        const start = (page - 1) * pageSize;
        return {
          items: matched.slice(start, start + pageSize),
          allTotal: items.length,
          total,
          page,
          pageSize,
          loading,
          error,
          search: filters.search,
          type: filters.status ?? 'all',
          totalSize: items.reduce((sum, item) => sum + item.size, 0),
        };
      },
    ),
  );

  /** Metadata form; the image picker writes the URL through its CVA. */
  readonly form = this.formBuilder.nonNullable.group({
    url: ['', [Validators.required]],
    alt: ['', [requiredText]],
    filename: ['', [requiredText]],
    mime: [''],
    size: [0],
  });

  /** True once the filename has been typed manually. */
  filenameEdited = false;
  /** True while a create/update is in flight. */
  saving = false;
  /** True after a submit attempt so validation messages are visible. */
  submitted = false;
  /** Id of the item being edited; selects by id so duplicates stay unambiguous. */
  editingId: string | null = null;
  /** Id of the item being deleted, used to disable its row actions. */
  deletingId: string | null = null;

  private original?: MediaItem;
  private allItems: MediaItem[] = [];
  private filters: MediaFilters = { search: '', categoryId: null, tagId: null, status: null };
  private pageSize = 9;

  constructor() {
    this.store.dispatch(MediaActions.loadMedia());

    this.media$.pipe(takeUntilDestroyed()).subscribe((items) => (this.allItems = items));
    this.store
      .select(selectMediaFilters)
      .pipe(takeUntilDestroyed())
      .subscribe((filters) => (this.filters = filters));
    this.store
      .select(selectMediaPagination)
      .pipe(takeUntilDestroyed())
      .subscribe(({ pageSize }) => (this.pageSize = pageSize));

    // Derive display metadata from the selected URL until the user edits it.
    this.form.controls.url.valueChanges.pipe(takeUntilDestroyed()).subscribe((url) => {
      if (this.filenameEdited || this.editingId || !url) return;
      const meta = this.deriveMetadata(url);
      this.form.controls.filename.setValue(meta.filename, { emitEvent: false });
      this.form.controls.mime.setValue(meta.mime, { emitEvent: false });
      this.form.controls.size.setValue(meta.size, { emitEvent: false });
    });

    this.actions$
      .pipe(ofType(MediaActions.createMediaSuccess, MediaActions.updateMediaSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.saving = false;
        this.notify.success(this.editingId ? 'Media updated' : 'Media added');
        this.resetForm();
      });
    this.actions$
      .pipe(ofType(MediaActions.createMediaFailure, MediaActions.updateMediaFailure), takeUntilDestroyed())
      .subscribe(({ error }) => {
        this.saving = false;
        this.notify.error(error);
      });
    this.actions$
      .pipe(ofType(MediaActions.deleteMediaSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.deletingId = null;
        this.notify.success('Media deleted');
      });
    this.actions$
      .pipe(ofType(MediaActions.deleteMediaFailure), takeUntilDestroyed())
      .subscribe(({ error }) => {
        this.deletingId = null;
        this.notify.error(error);
      });
  }

  /** True when a control should show its validation message. */
  showError(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.submitted);
  }

  /** Human-readable size for previews and metadata. */
  formatSize(bytes: number): string {
    if (bytes <= 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /** Marks the filename as manually edited before the user types into it. */
  onFilenameInput(): void {
    this.filenameEdited = true;
  }

  /** Regenerates metadata from the current URL. */
  deriveFromUrl(): void {
    this.filenameEdited = false;
    const meta = this.deriveMetadata(this.form.controls.url.value);
    this.form.controls.filename.setValue(meta.filename);
    this.form.controls.mime.setValue(meta.mime);
    this.form.controls.size.setValue(meta.size);
    this.filenameEdited = true;
  }

  /** Switches the form into edit mode for a specific media id. */
  startEdit(item: MediaItem): void {
    if (this.saving || this.deletingId) return;
    this.editingId = item.id;
    this.original = item;
    this.filenameEdited = true;
    this.submitted = false;
    this.form.reset(
      {
        url: item.url,
        alt: item.alt,
        filename: item.filename,
        mime: item.mime,
        size: item.size,
      },
      { emitEvent: false },
    );
    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.store.dispatch(MediaActions.selectMedia({ id: item.id }));
  }

  /** Returns the form to create mode. */
  startCreate(): void {
    this.resetForm();
  }

  /** Saves the media metadata through the media slice. */
  save(): void {
    this.submitted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const values = this.form.getRawValue();
    this.saving = true;
    const item: MediaItem = {
      id: this.editingId ?? `media-${Date.now()}`,
      url: values.url.trim(),
      alt: values.alt.trim(),
      filename: values.filename.trim(),
      mime: values.mime.trim() || 'image/*',
      size: values.size,
      uploaded_by: this.original?.uploaded_by ?? 'user-01',
      created_at: this.original?.created_at ?? new Date().toISOString(),
    };
    this.store.dispatch(
      this.editingId ? MediaActions.updateMedia({ item }) : MediaActions.createMedia({ item }),
    );
  }

  /** Confirms and dispatches a media deletion. */
  confirmDelete(item: MediaItem): void {
    if (this.saving || this.deletingId) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete media',
        message: `Delete “${item.filename}”?`,
        detail: 'This removes the saved metadata only; no server file is uploaded in this demo.',
        confirmLabel: 'Delete',
        tone: 'danger',
        icon: 'delete_forever',
      },
    });
    ref.afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.deletingId = item.id;
        if (this.editingId === item.id) this.resetForm();
        this.store.dispatch(MediaActions.deleteMedia({ id: item.id }));
      });
  }

  /** Applies a debounced search term and returns to the first page. */
  onSearch(term: string): void {
    const next: MediaFilters = { ...this.filters, search: term };
    this.store.dispatch(MediaActions.setMediaFilters({ filters: { search: term } }));
    this.setPage(1, this.pageSize, next);
  }

  /** Applies the media type filter. */
  onTypeFilter(type: string): void {
    const value = type || 'all';
    const next: MediaFilters = { ...this.filters, status: value };
    this.store.dispatch(MediaActions.setMediaFilters({ filters: { status: value } }));
    this.setPage(1, this.pageSize, next);
  }

  /** Navigates to a page. */
  onPage(page: number): void {
    this.setPage(page, this.pageSize);
  }

  /** Changes the page size and returns to the first page. */
  onPageSize(size: number): void {
    this.setPage(1, size);
  }

  /** Clears search and filters. */
  clearFilters(): void {
    const next: MediaFilters = { ...this.filters, search: '', status: 'all' };
    this.store.dispatch(MediaActions.setMediaFilters({ filters: { search: '', status: 'all' } }));
    this.setPage(1, this.pageSize, next);
  }

  /** Retries a failed load. */
  retry(): void {
    this.store.dispatch(MediaActions.loadMedia());
  }

  private matching(items: MediaItem[], filters: MediaFilters): MediaItem[] {
    const term = filters.search.trim().toLowerCase();
    const type = filters.status ?? 'all';
    return items.filter((item) => {
      const matchesTerm =
        !term || `${item.filename} ${item.alt} ${item.url} ${item.mime}`.toLowerCase().includes(term);
      const isImage = item.mime.startsWith('image/');
      const matchesType = type === 'all' || (type === 'image' ? isImage : !isImage);
      return matchesTerm && matchesType;
    });
  }

  private setPage(page: number, pageSize: number, filters: MediaFilters = this.filters): void {
    this.store.dispatch(MediaActions.setMediaPage({ page, pageSize, total: this.matching(this.allItems, filters).length }));
  }

  private resetForm(): void {
    this.editingId = null;
    this.original = undefined;
    this.filenameEdited = false;
    this.submitted = false;
    this.form.reset({ url: '', alt: '', filename: '', mime: '', size: 0 });
    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.store.dispatch(MediaActions.selectMedia({ id: null }));
  }

  /** Derives safe display metadata from a URL or local data URL. */
  private deriveMetadata(url: string): { filename: string; mime: string; size: number } {
    const trimmed = url.trim();
    if (trimmed.startsWith('data:')) {
      const match = /^data:([^;,]+)/.exec(trimmed);
      const mime = match?.[1] ?? 'image/*';
      const comma = trimmed.indexOf(',');
      const payload = comma >= 0 ? trimmed.slice(comma + 1) : '';
      const extension = mime.split('/')[1]?.replace('jpeg', 'jpg') ?? 'img';
      return { filename: `upload.${extension}`, mime, size: Math.floor(payload.length * 0.75) };
    }

    const cleaned = trimmed.split(/[?#]/)[0] ?? '';
    const rawName = cleaned.split('/').filter(Boolean).pop() ?? 'asset';
    let filename = rawName;
    try {
      filename = decodeURIComponent(rawName);
    } catch {
      filename = rawName;
    }
    const parts = filename.split('.');
    const extension = parts.length > 1 ? (parts.pop() ?? '').toLowerCase() : '';
    const mimeByExtension: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
    };
    return { filename, mime: mimeByExtension[extension] ?? 'image/*', size: 0 };
  }
}
