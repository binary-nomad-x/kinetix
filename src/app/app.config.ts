import { ApplicationConfig, ErrorHandler, importProvidersFrom, inject, APP_INITIALIZER } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import {
  provideRouter,
  withComponentInputBinding,
  withEnabledBlockingInitialNavigation,
} from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatStepperModule } from '@angular/material/stepper';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { environment } from '@env/environment';
import { REPOSITORY_PROVIDERS } from '@core/providers';
import {
  AuthMockRepository,
  AuthHttpRepository,
  AuthRepository,
} from '@core/auth';
import {
  authInterceptor,
  baseUrlInterceptor,
  errorInterceptor,
  mockApiInterceptor,
} from '@core/interceptors';
import { AuthService, GlobalErrorHandler } from '@core/services';
import {
  AuthEffects,
  authReducer,
  AUTH_FEATURE_KEY,
  CategoriesEffects,
  categoriesReducer,
  CATEGORIES_FEATURE_KEY,
  CommentsEffects,
  commentsReducer,
  COMMENTS_FEATURE_KEY,
  MediaEffects,
  mediaReducer,
  MEDIA_FEATURE_KEY,
  PostsEffects,
  postsReducer,
  POSTS_FEATURE_KEY,
  SettingsEffects,
  settingsReducer,
  SETTINGS_FEATURE_KEY,
  TagsEffects,
  tagsReducer,
  TAGS_FEATURE_KEY,
  uiReducer,
  UI_FEATURE_KEY,
  UsersEffects,
  usersReducer,
  USERS_FEATURE_KEY,
} from './features';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStore({
      [POSTS_FEATURE_KEY]: postsReducer,
      [CATEGORIES_FEATURE_KEY]: categoriesReducer,
      [TAGS_FEATURE_KEY]: tagsReducer,
      [COMMENTS_FEATURE_KEY]: commentsReducer,
      [USERS_FEATURE_KEY]: usersReducer,
      [MEDIA_FEATURE_KEY]: mediaReducer,
      [SETTINGS_FEATURE_KEY]: settingsReducer,
      [AUTH_FEATURE_KEY]: authReducer,
      [UI_FEATURE_KEY]: uiReducer,
    }),
    provideEffects(
      PostsEffects,
      CategoriesEffects,
      TagsEffects,
      CommentsEffects,
      UsersEffects,
      MediaEffects,
      SettingsEffects,
      AuthEffects,
    ),
    provideStoreDevtools({ maxAge: 25, logOnly: environment.production }),
    provideRouter(routes, withComponentInputBinding(), withEnabledBlockingInitialNavigation()),
    provideAnimations(),
    provideHttpClient(
      withInterceptors([
        baseUrlInterceptor,
        authInterceptor,
        errorInterceptor,
        ...(environment.useMockApi ? [mockApiInterceptor] : []),
      ]),
    ),
    ...REPOSITORY_PROVIDERS,
    {
      provide: AuthRepository,
      useClass: environment.useMockApi ? AuthMockRepository : AuthHttpRepository,
    },
    // Hydrate the auth session (mock: stored profile; HTTP: GET /auth/me).
    {
      provide: APP_INITIALIZER,
      useFactory: () => {
        // Resolve the dependency while still inside the DI factory context;
        // the initializer itself runs later, outside any injection context.
        const auth = inject(AuthService);
        return () => auth.init().toPromise().then(() => undefined);
      },
      multi: true,
      deps: [],
    },
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    importProvidersFrom(ReactiveFormsModule, MatSnackBarModule, MatDialogModule, MatStepperModule),
  ],
};
