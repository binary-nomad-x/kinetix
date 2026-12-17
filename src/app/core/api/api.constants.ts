/**
 * Every REST endpoint the backend must implement (see `.ai/API_CONTRACT.md`).
 * This is the only place in the app where endpoint paths are written down.
 */
export const API = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    me: '/auth/me',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  posts: {
    list: '/posts',
    detail: (id: string): string => `/posts/${id}`,
    bySlug: (slug: string): string => `/posts/slug/${encodeURIComponent(slug)}`,
    create: '/posts',
    update: (id: string): string => `/posts/${id}`,
    delete: (id: string): string => `/posts/${id}`,
    publish: (id: string): string => `/posts/${id}/publish`,
    unpublish: (id: string): string => `/posts/${id}/unpublish`,
    bulkDelete: '/posts/bulk-delete',
    bulkPublish: '/posts/bulk-publish',
  },
  categories: {
    list: '/categories',
    detail: (id: string): string => `/categories/${id}`,
    bySlug: (slug: string): string => `/categories/slug/${encodeURIComponent(slug)}`,
    create: '/categories',
    update: (id: string): string => `/categories/${id}`,
    delete: (id: string): string => `/categories/${id}`,
  },
  tags: {
    list: '/tags',
    detail: (id: string): string => `/tags/${id}`,
    bySlug: (slug: string): string => `/tags/slug/${encodeURIComponent(slug)}`,
    create: '/tags',
    update: (id: string): string => `/tags/${id}`,
    delete: (id: string): string => `/tags/${id}`,
  },
  comments: {
    list: '/comments',
    detail: (id: string): string => `/comments/${id}`,
    create: '/comments',
    update: (id: string): string => `/comments/${id}`,
    delete: (id: string): string => `/comments/${id}`,
    approve: (id: string): string => `/comments/${id}/approve`,
    reject: (id: string): string => `/comments/${id}/reject`,
    spam: (id: string): string => `/comments/${id}/spam`,
    reply: (id: string): string => `/comments/${id}/reply`,
  },
  users: {
    list: '/users',
    detail: (id: string): string => `/users/${id}`,
    byEmail: (email: string): string => `/users/email/${encodeURIComponent(email)}`,
    bySlug: (slug: string): string => `/users/slug/${encodeURIComponent(slug)}`,
    create: '/users',
    update: (id: string): string => `/users/${id}`,
    delete: (id: string): string => `/users/${id}`,
    suspend: (id: string): string => `/users/${id}/suspend`,
    activate: (id: string): string => `/users/${id}/activate`,
  },
  media: {
    list: '/media',
    upload: '/media',
    detail: (id: string): string => `/media/${id}`,
    update: (id: string): string => `/media/${id}`,
    delete: (id: string): string => `/media/${id}`,
  },
  settings: {
    get: '/settings',
    update: '/settings',
  },
  newsletter: {
    subscribe: '/newsletter/subscribe',
    list: '/newsletter',
    unsubscribe: (id: string): string => `/newsletter/${id}`,
  },
  activity: {
    list: '/activity-log',
  },
} as const;
