import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Store } from '@ngrx/store';
import { NotificationService } from '@core/services';
import { ConfirmDialogComponent, PageHeaderComponent } from '@shared/components';
import { Category } from '@features/categories';
import { CategoriesActions, selectAllCategories } from '@features/categories';

/** Admin taxonomy management for categories. */
@Component({
  selector: 'app-admin-categories-page',
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, PageHeaderComponent],
  templateUrl: './categories.page.html',
  styles: [
    `
      table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
      th, td { text-align: left; padding: .6rem .75rem; border-bottom: 1px solid #e5e7eb; }
      th { font-size: .8rem; text-transform: uppercase; color: #6b7280; }
      form { display: flex; gap: .75rem; align-items: end; flex-wrap: wrap; max-width: 640px; }
      form mat-form-field { flex: 1; min-width: 200px; }
    `,
  ],
})
export class AdminCategoriesPage {
  private readonly store = inject(Store);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);
  /** Categories from the entity slice. */
  readonly categories$ = this.store.select(selectAllCategories);
  /** Create form with name and slug. */
  readonly form = new FormBuilder().nonNullable.group({
    name: ['', Validators.required],
    slug: ['', Validators.required],
    description: [''],
  });

  constructor() {
    this.store.dispatch(CategoriesActions.loadCategories());
  }

  /** Creates a category through the slice. */
  create(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const values = this.form.getRawValue();
    const now = new Date().toISOString();
    const category: Category = {
      id: `category-${Date.now()}`,
      name: values.name,
      slug: values.slug,
      description: values.description,
      parent_id: null,
      post_count: 0,
      created_at: now,
      updated_at: now,
    };
    this.store.dispatch(CategoriesActions.createCategories({ item: category }));
    this.notify.success('Category created');
    this.form.reset({ name: '', slug: '', description: '' });
  }

  /** Confirms and dispatches a category deletion. */
  confirmDelete(category: Category): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete category', message: `Delete “${category.name}”?`, confirmLabel: 'Delete' },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      this.store.dispatch(CategoriesActions.deleteCategories({ id: category.id }));
      this.notify.success('Category deleted');
    });
  }
}
