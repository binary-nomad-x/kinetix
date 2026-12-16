import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { StatCardComponent } from '@shared/components';
import { CategoriesActions, selectAllCategories } from '@features/categories';
import { CommentsActions, selectAllComments } from '@features/comments';
import { MediaActions, selectAllMedia } from '@features/media';
import { PostsActions, selectAllPosts } from '@features/posts';
import { TagsActions, selectAllTags } from '@features/tags';
import { UsersActions, selectAllUsers } from '@features/users';

/** Admin overview with headline metrics. */
@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [AsyncPipe, StatCardComponent],
  templateUrl: './dashboard.page.html',
  styles: [
    `
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
      h1 { margin: 0 0 1.25rem; }
    `,
  ],
})
export class AdminDashboardPage {
  private readonly store = inject(Store);

  /** Store-driven metrics. */
  readonly posts$ = this.store.select(selectAllPosts);
  readonly comments$ = this.store.select(selectAllComments);
  readonly categories$ = this.store.select(selectAllCategories);
  readonly tags$ = this.store.select(selectAllTags);
  readonly users$ = this.store.select(selectAllUsers);
  readonly media$ = this.store.select(selectAllMedia);

  constructor() {
    this.store.dispatch(PostsActions.loadPosts());
    this.store.dispatch(CategoriesActions.loadCategories());
    this.store.dispatch(TagsActions.loadTags());
    this.store.dispatch(CommentsActions.loadComments());
    this.store.dispatch(UsersActions.loadUsers());
    this.store.dispatch(MediaActions.loadMedia());
  }
}
