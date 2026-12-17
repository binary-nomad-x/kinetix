import { Provider } from '@angular/core';
import { ApiConfigService } from '@core/services';
import { NewsletterHttpRepository, NewsletterRepository } from '@features/blog/services';
import {
  ActivityHttpRepository,
  ActivityMockRepository,
  ActivityRepository,
} from '@features/activity/services';
import {
  CategoryHttpRepository,
  CategoryMockRepository,
  CategoryRepository,
} from '@features/categories/services';
import {
  CommentHttpRepository,
  CommentMockRepository,
  CommentRepository,
} from '@features/comments/services';
import {
  MediaHttpRepository,
  MediaMockRepository,
  MediaRepository,
} from '@features/media/services';
import {
  PostHttpRepository,
  PostMockRepository,
  PostRepository,
} from '@features/posts/services';
import {
  SettingsHttpRepository,
  SettingsMockRepository,
  SettingsRepository,
} from '@features/settings/services';
import { TagHttpRepository, TagMockRepository, TagRepository } from '@features/tags/services';
import { UserHttpRepository, UserMockRepository, UserRepository } from '@features/users/services';

/**
 * The single mock → HTTP switch. Set `environment.useMockApi` to false to use the
 * HTTP repositories; no feature code needs to change.
 */
export const REPOSITORY_PROVIDERS: Provider[] = [
  // Concrete repositories are @Injectable() without `providedIn`, so they must be
  // registered here before the factories below can inject them as deps.
  ActivityMockRepository,
  ActivityHttpRepository,
  PostMockRepository,
  PostHttpRepository,
  CategoryMockRepository,
  CategoryHttpRepository,
  TagMockRepository,
  TagHttpRepository,
  CommentMockRepository,
  CommentHttpRepository,
  UserMockRepository,
  UserHttpRepository,
  MediaMockRepository,
  MediaHttpRepository,
  SettingsMockRepository,
  SettingsHttpRepository,
  NewsletterHttpRepository,
  { provide: NewsletterRepository, useClass: NewsletterHttpRepository },
  {
    provide: ActivityRepository,
    useFactory: (
      config: ApiConfigService,
      mock: ActivityMockRepository,
      http: ActivityHttpRepository,
    ) => (config.useMockApi ? mock : http),
    deps: [ApiConfigService, ActivityMockRepository, ActivityHttpRepository],
  },
  {
    provide: PostRepository,
    useFactory: (config: ApiConfigService, mock: PostMockRepository, http: PostHttpRepository) =>
      config.useMockApi ? mock : http,
    deps: [ApiConfigService, PostMockRepository, PostHttpRepository],
  },
  {
    provide: CategoryRepository,
    useFactory: (
      config: ApiConfigService,
      mock: CategoryMockRepository,
      http: CategoryHttpRepository,
    ) => (config.useMockApi ? mock : http),
    deps: [ApiConfigService, CategoryMockRepository, CategoryHttpRepository],
  },
  {
    provide: TagRepository,
    useFactory: (config: ApiConfigService, mock: TagMockRepository, http: TagHttpRepository) =>
      config.useMockApi ? mock : http,
    deps: [ApiConfigService, TagMockRepository, TagHttpRepository],
  },
  {
    provide: CommentRepository,
    useFactory: (
      config: ApiConfigService,
      mock: CommentMockRepository,
      http: CommentHttpRepository,
    ) => (config.useMockApi ? mock : http),
    deps: [ApiConfigService, CommentMockRepository, CommentHttpRepository],
  },
  {
    provide: UserRepository,
    useFactory: (config: ApiConfigService, mock: UserMockRepository, http: UserHttpRepository) =>
      config.useMockApi ? mock : http,
    deps: [ApiConfigService, UserMockRepository, UserHttpRepository],
  },
  {
    provide: MediaRepository,
    useFactory: (config: ApiConfigService, mock: MediaMockRepository, http: MediaHttpRepository) =>
      config.useMockApi ? mock : http,
    deps: [ApiConfigService, MediaMockRepository, MediaHttpRepository],
  },
  {
    provide: SettingsRepository,
    useFactory: (
      config: ApiConfigService,
      mock: SettingsMockRepository,
      http: SettingsHttpRepository,
    ) => (config.useMockApi ? mock : http),
    deps: [ApiConfigService, SettingsMockRepository, SettingsHttpRepository],
  },
];
