import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { NotificationService } from '@core/services';
import { PendingChangesService } from '@core/guards';
import { PageHeaderComponent } from '@shared/components';
import { Post, PostStatus } from '@features/posts';
import { CategoriesActions, selectAllCategories } from '@features/categories';
import { PostsActions, selectAllPosts } from '@features/posts';
import { selectAllTags, TagsActions } from '@features/tags';
import { ImagePickerComponent, RichTextEditorComponent, TagInputComponent } from '@shared/components';

/** Create/edit screen for a single post. */
@Component({
  selector: 'app-admin-post-editor-page',
  standalone: true,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    PageHeaderComponent,
    ImagePickerComponent,
    RichTextEditorComponent,
    TagInputComponent,
  ],
  templateUrl: './post-editor.page.html',
  styles: [
    `
      form { display: grid; gap: 1rem; max-width: 860px; }
      .row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    `,
  ],
})
export class AdminPostEditorPage {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);
  private readonly pendingChanges = inject(PendingChangesService);
  private readonly formBuilder = new FormBuilder();
  /** Existing post id when editing. */
  readonly postId = this.route.snapshot.paramMap.get('id');
  /** Categories available for assignment. */
  readonly categories$ = this.store.select(selectAllCategories);
  /** Tags available for assignment. */
  readonly tags$ = this.store.select(selectAllTags);

  /** Post form; controls mirror the Post model fields. */
  readonly form = this.formBuilder.nonNullable.group({
    title: ['', Validators.required],
    slug: ['', Validators.required],
    excerpt: ['', Validators.required],
    description: [''],
    featured_image: [''],
    category_id: ['', Validators.required],
    tag_ids: ['' as unknown as string[]],
    status: ['draft' as PostStatus],
    is_published: [false],
    meta_title: [''],
    meta_description: [''],
  });

  constructor() {
    this.store.dispatch(CategoriesActions.loadCategories());
    this.store.dispatch(TagsActions.loadTags());
    this.store.dispatch(PostsActions.loadPosts());
    // Track dirty state for unsavedChangesGuard.
    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.pendingChanges.setDirty('post-editor', this.form.dirty));
    if (this.postId) {
      this.store.select(selectAllPosts).subscribe((posts) => {
        const post = posts.find((item) => item.id === this.postId);
        if (post) this.form.patchValue({ ...post, featured_image: post.featured_image ?? '' });
      });
    }
  }

  /** Persists the post through the posts slice. */
  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const values = this.form.getRawValue();
    const now = new Date().toISOString();
    const post: Post = {
      id: this.postId ?? `post-${Date.now()}`,
      title: values.title,
      slug: values.slug,
      excerpt: values.excerpt,
      description: values.description,
      featured_image: values.featured_image || null,
      category_id: values.category_id,
      tag_ids: values.tag_ids ?? [],
      author_id: 'user-01',
      is_published: values.is_published,
      status: values.status,
      published_at: values.is_published ? now : null,
      created_at: now,
      updated_at: now,
      reading_time: Math.max(1, Math.ceil(values.description.split(/\s+/).length / 200)),
      views: 0,
      meta_title: values.meta_title,
      meta_description: values.meta_description,
    };
    if (this.postId) {
      this.store.dispatch(PostsActions.updatePosts({ item: post }));
      this.notify.success('Post updated');
    } else {
      this.store.dispatch(PostsActions.createPosts({ item: post }));
      this.notify.success('Post created');
    }
    void this.router.navigate(['/admin/posts']);
  }
}
