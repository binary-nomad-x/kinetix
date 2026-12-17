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
  CategoriesActions,
  CategoriesFilters,
  Category,
  selectAllCategories,
  selectCategoriesError,
  selectCategoriesFilters,
  selectCategoriesLoading,
  selectCategoriesPagination,
} from '@features/categories';

/** Rejects whitespace-only text while keeping a simple `required` error. */
function requiredText(control: AbstractControl): ValidationErrors | null {
  return String(control.value ?? '').trim() ? null : { required: true };
}

/** Combined view state for the category list. */
interface CategoryListVm {
  items: Category[];
  all: Category[];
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

/** Admin taxonomy management for categories. */
@Component({
  selector: 'app-admin-categories-page',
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
  templateUrl: './categories.page.html',
  styleUrl: './categories.page.css',
})
export class AdminCategoriesPage {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);
  private readonly formBuilder = new FormBuilder();

  /** Categories from the entity slice, used for parent options and duplicate checks. */
  readonly categories$ = this.store.select(selectAllCategories);
  /** Filtered, paginated list state derived from the store. */
  readonly vm$ = combineLatest([
    this.categories$,
    this.store.select(selectCategoriesLoading),
    this.store.select(selectCategoriesError),
    this.store.select(selectCategoriesFilters),
    this.store.select(selectCategoriesPagination),
  ]).pipe(
    map(
      ([items, loading, error, filters, pagination]): CategoryListVm => {
        const matched = this.matching(items, filters);
        const total = matched.length;
        const pageSize = pagination.pageSize > 0 ? pagination.pageSize : 9;
        const lastPage = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.min(Math.max(1, pagination.page), lastPage);
        const start = (page - 1) * pageSize;
        return {
          items: matched.slice(start, start + pageSize),
          all: items,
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

  /** Create/edit form; controls mirror the editable Category fields. */
  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [requiredText]],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]],
    description: [''],
    parent_id: [''],
  });

  /** True once the slug has been typed or generated manually. */
  slugEdited = false;
  /** True while a create/update is in flight. */
  saving = false;
  /** True after a submit attempt so validation messages are visible. */
  submitted = false;
  /** Id of the category being edited; selects by id so duplicates stay unambiguous. */
  editingId: string | null = null;
  /** Id of the category being deleted, used to disable its row actions. */
  deletingId: string | null = null;

  private original?: Category;
  private allItems: Category[] = [];
  private filters: CategoriesFilters = { search: '', categoryId: null, tagId: null, status: null };
  private pageSize = 9;

  constructor() {
    this.store.dispatch(CategoriesActions.loadCategories());

    this.categories$.pipe(takeUntilDestroyed()).subscribe((items) => (this.allItems = items));
    this.store
      .select(selectCategoriesFilters)
      .pipe(takeUntilDestroyed())
      .subscribe((filters) => (this.filters = filters));
    this.store
      .select(selectCategoriesPagination)
      .pipe(takeUntilDestroyed())
      .subscribe(({ pageSize }) => (this.pageSize = pageSize));

    // Keep the slug in sync with the name until the user edits it manually.
    this.form.controls.name.valueChanges.pipe(takeUntilDestroyed()).subscribe((name) => {
      if (!this.slugEdited && !this.editingId) {
        this.form.controls.slug.setValue(slugify(name), { emitEvent: false });
      }
    });

    this.actions$
      .pipe(
        ofType(CategoriesActions.createCategoriesSuccess, CategoriesActions.updateCategoriesSuccess),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.saving = false;
        this.notify.success(this.editingId ? 'Category updated' : 'Category created');
        this.resetForm();
      });
    this.actions$
      .pipe(
        ofType(CategoriesActions.createCategoriesFailure, CategoriesActions.updateCategoriesFailure),
        takeUntilDestroyed(),
      )
      .subscribe(({ error }) => {
        this.saving = false;
        this.notify.error(error);
      });
    this.actions$
      .pipe(ofType(CategoriesActions.deleteCategoriesSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.deletingId = null;
        this.notify.success('Category deleted');
      });
    this.actions$
      .pipe(ofType(CategoriesActions.deleteCategoriesFailure), takeUntilDestroyed())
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
    if (control.hasError('duplicate')) return 'Another category already uses this slug.';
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

  /** Switches the form into edit mode for a specific category id. */
  startEdit(category: Category): void {
    if (this.saving || this.deletingId) return;
    this.editingId = category.id;
    this.original = category;
    this.slugEdited = true;
    this.submitted = false;
    this.form.reset(
      {
        name: category.name,
        slug: category.slug,
        description: category.description,
        parent_id: category.parent_id ?? '',
      },
      { emitEvent: false },
    );
    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.store.dispatch(CategoriesActions.selectCategories({ id: category.id }));
  }

  /** Returns the form to create mode. */
  startCreate(): void {
    this.resetForm();
  }

  /** Persists the form through the categories slice. */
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
      this.notify.error('A category with this slug already exists.');
      return;
    }

    this.saving = true;
    const now = new Date().toISOString();
    const category: Category = {
      id: this.editingId ?? `category-${Date.now()}`,
      name: values.name.trim(),
      slug,
      description: values.description.trim(),
      parent_id: values.parent_id || null,
      post_count: this.original?.post_count ?? 0,
      created_at: this.original?.created_at ?? now,
      updated_at: now,
    };
    this.store.dispatch(
      this.editingId
        ? CategoriesActions.updateCategories({ item: category })
        : CategoriesActions.createCategories({ item: category }),
    );
  }

  /** Confirms and dispatches a category deletion. */
  confirmDelete(category: Category): void {
    if (this.saving || this.deletingId) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete category',
        message: `Delete “${category.name}”?`,
        detail: 'This only removes the grouping. Posts are not deleted.',
        confirmLabel: 'Delete',
        tone: 'danger',
        icon: 'delete_forever',
      },
    });
    ref.afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.deletingId = category.id;
        if (this.editingId === category.id) this.resetForm();
        this.store.dispatch(CategoriesActions.deleteCategories({ id: category.id }));
      });
  }

  /** Applies a debounced search term and returns to the first page. */
  onSearch(term: string): void {
    const next: CategoriesFilters = { ...this.filters, search: term };
    this.store.dispatch(CategoriesActions.setCategoriesFilters({ filters: { search: term } }));
    this.setPage(1, this.pageSize, next);
  }

  /** Applies the post-count filter. */
  onStatusFilter(status: string): void {
    const value = status || 'all';
    const next: CategoriesFilters = { ...this.filters, status: value };
    this.store.dispatch(CategoriesActions.setCategoriesFilters({ filters: { status: value } }));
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
    const next: CategoriesFilters = { ...this.filters, search: '', status: 'all' };
    this.store.dispatch(CategoriesActions.setCategoriesFilters({ filters: { search: '', status: 'all' } }));
    this.setPage(1, this.pageSize, next);
  }

  /** Retries a failed load. */
  retry(): void {
    this.store.dispatch(CategoriesActions.loadCategories());
  }

  private matching(items: Category[], filters: CategoriesFilters): Category[] {
    const term = filters.search.trim().toLowerCase();
    const status = filters.status ?? 'all';
    return items.filter((item) => {
      const matchesTerm =
        !term || `${item.name} ${item.slug} ${item.description}`.toLowerCase().includes(term);
      const matchesStatus =
        status === 'all' ||
        (status === 'with-posts' && item.post_count > 0) ||
        (status === 'no-posts' && item.post_count === 0);
      return matchesTerm && matchesStatus;
    });
  }

  private setPage(page: number, pageSize: number, filters: CategoriesFilters = this.filters): void {
    this.store.dispatch(
      CategoriesActions.setCategoriesPage({ page, pageSize, total: this.matching(this.allItems, filters).length }),
    );
  }

  private resetForm(): void {
    this.editingId = null;
    this.original = undefined;
    this.slugEdited = false;
    this.submitted = false;
    this.form.reset({ name: '', slug: '', description: '', parent_id: '' });
    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.store.dispatch(CategoriesActions.selectCategories({ id: null }));
  }
}
