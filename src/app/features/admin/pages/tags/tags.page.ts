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
import { Tag } from '@features/tags';
import { TagsActions, selectAllTags } from '@features/tags';

/** Admin taxonomy management for tags. */
@Component({
  selector: 'app-admin-tags-page',
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, PageHeaderComponent],
  templateUrl: './tags.page.html',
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
export class AdminTagsPage {
  private readonly store = inject(Store);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);
  /** Tags from the entity slice. */
  readonly tags$ = this.store.select(selectAllTags);
  /** Create form with name and slug. */
  readonly form = new FormBuilder().nonNullable.group({
    name: ['', Validators.required],
    slug: ['', Validators.required],
  });

  constructor() {
    this.store.dispatch(TagsActions.loadTags());
  }

  /** Creates a tag through the slice. */
  create(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const values = this.form.getRawValue();
    const tag: Tag = {
      id: `tag-${Date.now()}`,
      name: values.name,
      slug: values.slug,
      post_count: 0,
      created_at: new Date().toISOString(),
    };
    this.store.dispatch(TagsActions.createTags({ item: tag }));
    this.notify.success('Tag created');
    this.form.reset({ name: '', slug: '' });
  }

  /** Confirms and dispatches a tag deletion. */
  confirmDelete(tag: Tag): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete tag', message: `Delete “${tag.name}”?`, confirmLabel: 'Delete' },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      this.store.dispatch(TagsActions.deleteTags({ id: tag.id }));
      this.notify.success('Tag deleted');
    });
  }
}
