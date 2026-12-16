import { createReducer, on } from '@ngrx/store';
import { PostsActions } from './posts.actions';
import { postsAdapter, initialPostsState, PostsState } from './posts.state';

/** Reducer for the posts slice. */
export const postsReducer = createReducer(
  initialPostsState,
  on(PostsActions.loadPosts, (state): PostsState => ({ ...state, loading: true, error: null })),
  on(PostsActions.loadPostsSuccess, (state, { items }): PostsState =>
    postsAdapter.setAll(items, {
      ...state,
      loading: false,
      pagination: { ...state.pagination, total: items.length },
    }),
  ),
  on(PostsActions.loadPostsFailure, (state, { error }): PostsState => ({ ...state, loading: false, error })),
  on(PostsActions.createPosts, (state): PostsState => ({ ...state, loading: true, error: null })),
  on(PostsActions.createPostsSuccess, (state, { item }): PostsState =>
    postsAdapter.addOne(item, { ...state, loading: false }),
  ),
  on(PostsActions.createPostsFailure, (state, { error }): PostsState => ({ ...state, loading: false, error })),
  on(PostsActions.updatePosts, (state): PostsState => ({ ...state, loading: true, error: null })),
  on(PostsActions.updatePostsSuccess, (state, { item }): PostsState =>
    postsAdapter.upsertOne(item, { ...state, loading: false }),
  ),
  on(PostsActions.updatePostsFailure, (state, { error }): PostsState => ({ ...state, loading: false, error })),
  on(PostsActions.deletePosts, (state): PostsState => ({ ...state, loading: true, error: null })),
  on(PostsActions.deletePostsSuccess, (state, { id }): PostsState => ({
    ...postsAdapter.removeOne(id, state),
    loading: false,
    selectedId: state.selectedId === id ? null : state.selectedId,
  })),
  on(PostsActions.deletePostsFailure, (state, { error }): PostsState => ({ ...state, loading: false, error })),
  on(PostsActions.setPostsFilters, (state, { filters }): PostsState => ({
    ...state,
    filters: { ...state.filters, ...filters },
  })),
  on(PostsActions.setPostsPage, (state, { page, pageSize, total }): PostsState => ({
    ...state,
    pagination: { page, pageSize, total },
  })),
  on(PostsActions.selectPosts, (state, { id }): PostsState => ({ ...state, selectedId: id })),
  on(PostsActions.setCurrentUser, (state, { id }): PostsState => ({ ...state, currentUserId: id })),
  on(PostsActions.resetPosts, (): PostsState => initialPostsState),
);
