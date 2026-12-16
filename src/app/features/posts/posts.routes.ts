import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import {
  MultiStepPostFormComponent,
  PostCreateComponent,
  PostDetailComponent,
  PostEditComponent,
  PostListComponent,
} from './pages';
import { POSTS_ROUTE_PATHS } from './posts.constants';
import { PostsEffects } from './store/posts.effects';
import { postsFeatureKey, postsReducer } from './store';

/** Routes owned by the posts feature. */
export const POSTS_ROUTES: Routes = [
  {
    path: POSTS_ROUTE_PATHS.list,
    providers: [provideState(postsFeatureKey, postsReducer), provideEffects(PostsEffects)],
    children: [
      { path: POSTS_ROUTE_PATHS.list, pathMatch: 'full', component: PostListComponent },
      { path: POSTS_ROUTE_PATHS.detail, component: PostDetailComponent },
      { path: POSTS_ROUTE_PATHS.create, component: PostCreateComponent },
      { path: POSTS_ROUTE_PATHS.edit, component: PostEditComponent },
      { path: POSTS_ROUTE_PATHS.multiStepCreate, component: MultiStepPostFormComponent },
      { path: POSTS_ROUTE_PATHS.wildcard, redirectTo: POSTS_ROUTE_PATHS.list },
    ],
  },
];
