# State Map — posts slice

## Store shape

```ts
{
  posts: {
    posts: Post[];        // in-memory collection (mock today)
    error: string | null; // normalised error from the last failed action
  }
}
```

`Post` = `{ id, title, slug, excerpt, description, is_published, created_at, updated_at }`.
`id` is `number | string`: mock records keep their legacy UUID strings, new posts get numeric ids from `generateNextPostId`.

Registration: root `provideStore()` in `app.config.ts`; feature slice added by `provideState(postsFeatureKey, postsReducer)` and `provideEffects(PostsEffects)` in `posts.routes.ts`.

## Actions (`store/posts.actions.ts`)

| Action | One-line description |
| --- | --- |
| `loadPosts` | Requests the full post list. |
| `loadPostsSuccess` | Stores the loaded posts and clears the error. |
| `loadPostsFailure` | Stores the load error message. |
| `addPost` | Requests creation of a post. |
| `addPostSuccess` | Appends the created post and clears the error. |
| `addPostFailure` | Stores the creation error message. |
| `updatePost` | Requests an update by post id. |
| `updatePostSuccess` | Replaces the matching post and clears the error. |
| `updatePostFailure` | Stores the update error message. |
| `deletePost` | Requests deletion by id. |
| `deletePostSuccess` | Removes the matching post and clears the error. |
| `deletePostFailure` | Stores the deletion error message. |

## Reducer (`store/posts.reducer.ts`)

`postsReducer` handles the four success actions and four failure actions. Initiate actions (`loadPosts`, `addPost`, `updatePost`, `deletePost`) are **not** handled yet — adding `loading` state is a planned improvement.

## Effects (`store/posts.effects.ts`)

| Effect | One-line description |
| --- | --- |
| `loadPosts$` | Calls `PostService.getPosts()` on `loadPosts`. |
| `addPost$` | Calls `PostService.addPost(post)` on `addPost`. |
| `updatePost$` | Calls `PostService.updatePost(post)` on `updatePost`. |
| `deletePost$` | Calls `PostService.deletePost(id)` on `deletePost`. |

All effects map thrown errors through `toPostError` into the matching `*Failure` action.

## Selectors (`store/posts.selectors.ts`)

| Selector | One-line description |
| --- | --- |
| `selectPostsState` | Feature selector for `state.posts`. |
| `selectAllPosts` | Returns every post in the collection. |
| `selectPostsError` | Returns the latest error message or `null`. |
| `selectPostById(id)` | Factory that selects one post by id (string/number safe). |

## Who dispatches what

**Current:** no component dispatches store actions. `PostListComponent`, `PostDetailComponent`, `PostCreateComponent`, `PostEditComponent`, and `MultiStepPostFormComponent` call `PostService` directly and drive their own local state. The store is registered and testable but idle.

**Next:** migrate `PostListComponent` to dispatch `loadPosts` / `deletePost` and read `selectAllPosts` / `selectPostsError`; then the form pages to dispatch `addPost` / `updatePost`.

**Testing note:** `posts.utils.spec.ts` covers the pure helpers (`generateNextPostId`, `toPostError`). No reducer/effect specs exist yet.
