import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { filter, map, take } from 'rxjs';
import { PendingChangesService } from '@core/guards';
import { AuthService, NotificationService } from '@core/services';
import {
  ImagePickerComponent,
  PageHeaderComponent,
  RichTextEditorComponent,
  TagInputComponent,
} from '@shared/components';
import { slugify } from '@shared/utils';
import { CategoriesActions, Category, selectAllCategories } from '@features/categories';
import { Post, PostsActions, PostStatus, selectAllPosts, selectPostsError } from '@features/posts';
import { selectAllTags, TagsActions, Tag } from '@features/tags';

/** Create/edit screen for a single post. */
@Component({
  selector: 'app-admin-post-editor-page',
  standalone: true,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTooltipModule,
    PageHeaderComponent,
    ImagePickerComponent,
    RichTextEditorComponent,
    TagInputComponent,
  ],
  templateUrl: './post-editor.page.html',
  styleUrl: './post-editor.page.css',
})
export class AdminPostEditorPage {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);
  private readonly auth = inject(AuthService);
  private readonly pendingChanges = inject(PendingChangesService);
  private readonly formBuilder = new FormBuilder();

  /** Existing post id when editing. */
  readonly postId = this.route.snapshot.paramMap.get('id');
  /** Categories available for assignment. */
  readonly categories$ = this.store.select(selectAllCategories);
  /** Tags available for assignment. */
  readonly tags$ = this.store.select(selectAllTags);
  /** Store error message for this slice. */
  readonly error$ = this.store.select(selectPostsError);

  /** Post form; controls mirror the editable Post fields. */
  readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]],
    excerpt: ['', [Validators.required, Validators.maxLength(300)]],
    description: ['', Validators.required],
    featured_image: [''],
    category_id: ['', Validators.required],
    tag_ids: [[] as string[]],
    status: ['draft' as PostStatus, Validators.required],
    is_published: [false],
    meta_title: [''],
    meta_description: [''],
    og_image: [''],
  });

  /** Tag names shown as chips (tag_ids holds their ids). */
  selectedTagNames: string[] = [];
  /** Whether the slug has been typed manually. */
  slugEdited = false;
  /** True while a save request is in flight. */
  saving = false;
  /** True after a submit attempt so all errors become visible. */
  submitted = false;
  /** Original post loaded for editing, preserving server-managed fields. */
  private originalPost?: Post;

  /** Available tag suggestions. */
  private availableTags: Tag[] = [];
  /** Author id taken from the signed-in user. */
  private readonly authorId = this.auth.getCurrentUserSnapshot()?.id ?? '';

  constructor() {
    this.store.dispatch(CategoriesActions.loadCategories());
    this.store.dispatch(TagsActions.loadTags());
    this.store.dispatch(PostsActions.loadPosts());

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.pendingChanges.setDirty('post-editor', this.form.dirty);
    });

    this.store
      .select(selectAllTags)
      .pipe(takeUntilDestroyed())
      .subscribe((tags) => {
        this.availableTags = tags;
      });

    this.store
      .select(selectAllCategories)
      .pipe(
        map((categories: Category[]) => categories),
        take(1),
        takeUntilDestroyed(),
      )
      .subscribe(() => undefined);

    if (this.postId) {
      this.store
        .select(selectAllPosts)
        .pipe(
          filter((posts) => posts.some((post) => post.id === this.postId)),
          take(1),
          takeUntilDestroyed(),
        )
        .subscribe((posts) => {
          const post = posts.find((item) => item.id === this.postId);
          if (!post) return;
          this.originalPost = post;
          this.selectedTagNames = this.namesForTags(post.tag_ids);
          this.form.reset(
            {
              title: post.title,
              slug: post.slug,
              excerpt: post.excerpt,
              description: post.description,
              featured_image: post.featured_image ?? '',
              category_id: post.category_id,
              tag_ids: post.tag_ids,
              status: post.status,
              is_published: post.is_published,
              meta_title: post.meta_title ?? '',
              meta_description: post.meta_description ?? '',
              og_image: post.og_image ?? '',
            },
            { emitEvent: false },
          );
          this.form.markAsPristine();
          this.form.markAsUntouched();
          this.pendingChanges.setDirty('post-editor', false);
        });
    }

    // Keep slug in sync with the title until the user edits it manually.
    this.form.controls.title.valueChanges.pipe(takeUntilDestroyed()).subscribe((title) => {
      if (!this.slugEdited && !this.postId) {
        this.form.controls.slug.setValue(slugify(title), { emitEvent: false });
      }
    });

    this.actions$
      .pipe(ofType(PostsActions.createPostsSuccess, PostsActions.updatePostsSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.saving = false;
        this.pendingChanges.setDirty('post-editor', false);
        this.notify.success(this.postId ? 'Post updated' : 'Post created');
        void this.router.navigate(['/admin/posts']);
      });
    this.actions$
      .pipe(ofType(PostsActions.createPostsFailure, PostsActions.updatePostsFailure), takeUntilDestroyed())
      .subscribe(() => (this.saving = false));
  }

  /** Maps tag entities to names for the chip input suggestions. */
  tagNames(tags: Tag[]): string[] {
    return tags.map((tag) => tag.name);
  }

  /** True when a control should display its validation message. */
  showError(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.submitted);
  }

  /** Human-readable error for the slug field. */
  get slugError(): string {
    const control = this.form.controls.slug;
    if (control.hasError('required')) return 'A URL slug is required.';
    if (control.hasError('pattern')) return 'Use lowercase letters, numbers and hyphens only.';
    return '';
  }

  /** Generates a slug from the current title. */
  generateSlug(): void {
    this.slugEdited = true;
    this.form.controls.slug.setValue(slugify(this.form.controls.title.value));
    this.form.controls.slug.markAsTouched();
  }

  /** Marks the slug as manually edited. */
  onSlugInput(): void {
    this.slugEdited = true;
  }

  /** Updates selected tag ids from the chip component's names. */
  onTagsChange(names: string[]): void {
    this.selectedTagNames = names;
    this.form.controls.tag_ids.setValue(names.map((name) => this.idForTag(name)));
    this.form.markAsDirty();
  }

  /** Keeps the status and published flag consistent. */
  onStatusChange(status: PostStatus): void {
    this.form.controls.is_published.setValue(status === 'published', { emitEvent: false });
    this.form.markAsDirty();
  }

  /** Toggling published updates the status as well. */
  onPublishedChange(published: boolean): void {
    if (published && this.form.controls.status.value !== 'published') {
      this.form.controls.status.setValue('published', { emitEvent: false });
    } else if (!published && this.form.controls.status.value === 'published') {
      this.form.controls.status.setValue('draft', { emitEvent: false });
    }
    this.form.markAsDirty();
  }

  /** Persists the post through the posts slice. */
  save(): void {
    this.submitted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.authorId) {
      this.notify.error('Your session has expired. Sign in again to save a post.');
      return;
    }
    this.saving = true;
    const values = this.form.getRawValue();
    const now = new Date().toISOString();
    const wasPublished = this.originalPost?.is_published ?? false;
    const post: Post = {
      ...(this.originalPost ?? {} as Post),
      id: this.postId ?? `post-${Date.now()}`,
      title: values.title.trim(),
      slug: values.slug.trim(),
      excerpt: values.excerpt.trim(),
      description: values.description.trim(),
      featured_image: values.featured_image.trim() || null,
      category_id: values.category_id,
      tag_ids: values.tag_ids,
      author_id: this.originalPost?.author_id ?? this.authorId,
      is_published: values.is_published,
      status: values.status,
      published_at:
        values.is_published && !wasPublished
          ? now
          : values.is_published
            ? (this.originalPost?.published_at ?? now)
            : null,
      created_at: this.originalPost?.created_at ?? now,
      updated_at: now,
      reading_time: Math.max(1, Math.ceil(values.description.trim().split(/\s+/).filter(Boolean).length / 200)),
      views: this.originalPost?.views ?? 0,
      meta_title: values.meta_title.trim() || undefined,
      meta_description: values.meta_description.trim() || undefined,
      og_image: values.og_image.trim() || undefined,
    };
    if (this.postId) {
      this.store.dispatch(PostsActions.updatePosts({ item: post }));
    } else {
      this.store.dispatch(PostsActions.createPosts({ item: post }));
    }
  }

  private namesForTags(ids: string[]): string[] {
    return ids
      .map((id) => this.availableTags.find((tag) => tag.id === id)?.name)
      .filter((name): name is string => Boolean(name));
  }

  private idForTag(name: string): string {
    const existing = this.availableTags.find(
      (tag) => tag.name.toLowerCase() === name.toLowerCase() || tag.slug === slugify(name),
    );
    return existing?.id ?? `tag-${slugify(name)}`;
  }
}
