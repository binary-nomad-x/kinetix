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
  LoadingSpinnerComponent,
  PageHeaderComponent,
  PaginationComponent,
  SearchInputComponent,
  StatCardComponent,
} from '@shared/components';
import { slugify } from '@shared/utils';
import {
  selectAllTags,
  selectTagsError,
  selectTagsFilters,
  selectTagsLoading,
  selectTagsPagination,
  Tag,
  TagsActions,
  TagsFilters,
} from '@features/tags';

/** Rejects whitespace-only text while keeping a simple `required` error. */
function requiredText(control: AbstractControl): ValidationErrors | null {
  return String(control.value ?? '').trim() ? null : { required: true };
}

/** Combined view state for the tag list. */
interface TagListVm {
  items: Tag[];
  allTotal: number;
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
  search: string;
  status: string;
  totalPosts: number;
}

/** Admin taxonomy management for tags. */
@Component({
  selector: 'app-admin-tags-page',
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
  ],
  templateUrl: './tags.page.html',
  styleUrl: './tags.page.css',
})
export class AdminTagsPage {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);
  private readonly formBuilder = new FormBuilder();

  /** Tags from the entity slice. */
  readonly tags$ = this.store.select(selectAllTags);
  /** Filtered, paginated list state derived from the store. */
  readonly vm$ = combineLatest([
    this.tags$,
    this.store.select(selectTagsLoading),
    this.store.select(selectTagsError),
    this.store.select(selectTagsFilters),
    this.store.select(selectTagsPagination),
  ]).pipe(
    map(
      ([items, loading, error, filters, pagination]): TagListVm => {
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
          status: filters.status ?? 'all',
          totalPosts: items.reduce((sum, item) => sum + item.post_count, 0),
        };
      },
    ),
  );

  /** Create/edit form; controls mirror the editable Tag fields. */
  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [requiredText]],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]],
  });

  /** True once the slug has been typed or generated manually. */
  slugEdited = false;
  /** True while a create/update is in flight. */
  saving = false;
  /** True after a submit attempt so validation messages are visible. */
  submitted = false;
  /** Id of the tag being edited; selects by id so duplicates stay unambiguous. */
  editingId: string | null = null;
  /** Id of the tag being deleted, used to disable its row actions. */
  deletingId: string | null = null;

  private original?: Tag;
  private allItems: Tag[] = [];
  private filters: TagsFilters = { search: '', categoryId: null, tagId: null, status: null };
  private pageSize = 9;

  constructor() {
    this.store.dispatch(TagsActions.loadTags());

    this.tags$.pipe(takeUntilDestroyed()).subscribe((items) => (this.allItems = items));
    this.store
      .select(selectTagsFilters)
      .pipe(takeUntilDestroyed())
      .subscribe((filters) => (this.filters = filters));
    this.store
      .select(selectTagsPagination)
      .pipe(takeUntilDestroyed())
      .subscribe(({ pageSize }) => (this.pageSize = pageSize));

    // Keep the slug in sync with the name until the user edits it manually.
    this.form.controls.name.valueChanges.pipe(takeUntilDestroyed()).subscribe((name) => {
      if (!this.slugEdited && !this.editingId) {
        this.form.controls.slug.setValue(slugify(name), { emitEvent: false });
      }
    });

    this.actions$
      .pipe(ofType(TagsActions.createTagsSuccess, TagsActions.updateTagsSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.saving = false;
        this.notify.success(this.editingId ? 'Tag updated' : 'Tag created');
        this.resetForm();
      });
    this.actions$
      .pipe(ofType(TagsActions.createTagsFailure, TagsActions.updateTagsFailure), takeUntilDestroyed())
      .subscribe(({ error }) => {
        this.saving = false;
        this.notify.error(error);
      });
    this.actions$
      .pipe(ofType(TagsActions.deleteTagsSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.deletingId = null;
        this.notify.success('Tag deleted');
      });
    this.actions$
      .pipe(ofType(TagsActions.deleteTagsFailure), takeUntilDestroyed())
      .subscribe(({ error }) => {
        this.deletingId = null;
        this.notify.error(error);
      });
  }

  /** True when a control should show its validation message. */
  showError(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.submitted);
  }

  /** Human-readable slug validation message. */
  get slugError(): string {
    const control = this.form.controls.slug;
    if (control.hasError('required')) return 'A URL slug is required.';
    if (control.hasError('pattern')) return 'Use lowercase letters, numbers and hyphens only.';
    if (control.hasError('duplicate')) return 'Another tag already uses this slug.';
    return '';
  }

  /** Marks the slug as manually edited before the user types into it. */
  onSlugInput(): void {
    this.slugEdited = true;
  }

  /** Regenerates the slug from the current name. */
  generateSlug(): void {
    this.slugEdited = true;
    this.form.controls.slug.setValue(slugify(this.form.controls.name.value));
    this.form.controls.slug.markAsTouched();
  }

  /** Switches the form into edit mode for a specific tag id. */
  startEdit(tag: Tag): void {
    if (this.saving || this.deletingId) return;
    this.editingId = tag.id;
    this.original = tag;
    this.slugEdited = true;
    this.submitted = false;
    this.form.reset({ name: tag.name, slug: tag.slug }, { emitEvent: false });
    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.store.dispatch(TagsActions.selectTags({ id: tag.id }));
  }

  /** Returns the form to create mode. */
  startCreate(): void {
    this.resetForm();
  }

  /** Persists the form through the tags slice. */
  save(): void {
    this.submitted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const values = this.form.getRawValue();
    const slug = values.slug.trim();
    const duplicate = this.allItems.some(
      (item) => item.id !== this.editingId && item.slug.toLowerCase() === slug.toLowerCase(),
    );
    if (duplicate) {
      this.form.controls.slug.setErrors({ duplicate: true });
      this.form.controls.slug.markAsTouched();
      this.notify.error('A tag with this slug already exists.');
      return;
    }

    this.saving = true;
    const tag: Tag = {
      id: this.editingId ?? `tag-${Date.now()}`,
      name: values.name.trim(),
      slug,
      post_count: this.original?.post_count ?? 0,
      created_at: this.original?.created_at ?? new Date().toISOString(),
    };
    this.store.dispatch(
      this.editingId ? TagsActions.updateTags({ item: tag }) : TagsActions.createTags({ item: tag }),
    );
  }

  /** Confirms and dispatches a tag deletion. */
  confirmDelete(tag: Tag): void {
    if (this.saving || this.deletingId) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete tag',
        message: `Delete “${tag.name}”?`,
        detail: 'Existing posts keep the label text but lose this shared tag.',
        confirmLabel: 'Delete',
        tone: 'danger',
        icon: 'delete_forever',
      },
    });
    ref.afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.deletingId = tag.id;
        if (this.editingId === tag.id) this.resetForm();
        this.store.dispatch(TagsActions.deleteTags({ id: tag.id }));
      });
  }

  /** Applies a debounced search term and returns to the first page. */
  onSearch(term: string): void {
    const next: TagsFilters = { ...this.filters, search: term };
    this.store.dispatch(TagsActions.setTagsFilters({ filters: { search: term } }));
    this.setPage(1, this.pageSize, next);
  }

  /** Applies the post-count filter. */
  onStatusFilter(status: string): void {
    const value = status || 'all';
    const next: TagsFilters = { ...this.filters, status: value };
    this.store.dispatch(TagsActions.setTagsFilters({ filters: { status: value } }));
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
    const next: TagsFilters = { ...this.filters, search: '', status: 'all' };
    this.store.dispatch(TagsActions.setTagsFilters({ filters: { search: '', status: 'all' } }));
    this.setPage(1, this.pageSize, next);
  }

  /** Retries a failed load. */
  retry(): void {
    this.store.dispatch(TagsActions.loadTags());
  }

  private matching(items: Tag[], filters: TagsFilters): Tag[] {
    const term = filters.search.trim().toLowerCase();
    const status = filters.status ?? 'all';
    return items.filter((item) => {
      const matchesTerm = !term || `${item.name} ${item.slug}`.toLowerCase().includes(term);
      const matchesStatus =
        status === 'all' ||
        (status === 'with-posts' && item.post_count > 0) ||
        (status === 'no-posts' && item.post_count === 0);
      return matchesTerm && matchesStatus;
    });
  }

  private setPage(page: number, pageSize: number, filters: TagsFilters = this.filters): void {
    this.store.dispatch(TagsActions.setTagsPage({ page, pageSize, total: this.matching(this.allItems, filters).length }));
  }

  private resetForm(): void {
    this.editingId = null;
    this.original = undefined;
    this.slugEdited = false;
    this.submitted = false;
    this.form.reset({ name: '', slug: '' });
    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.store.dispatch(TagsActions.selectTags({ id: null }));
  }
}
