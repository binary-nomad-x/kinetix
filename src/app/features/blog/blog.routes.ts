import { Routes } from '@angular/router';
import { BlogLayoutComponent } from './layout';

/** Lazy-loaded public blog routes. */
export const BLOG_ROUTES: Routes = [
  {
    path: '',
    component: BlogLayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./pages').then((m) => m.HomePage), title: 'Kinetix — Home' },
      { path: 'blog', loadComponent: () => import('./pages').then((m) => m.PostListPage), title: 'Blog' },
      { path: 'blog/search', loadComponent: () => import('./pages').then((m) => m.SearchPage), title: 'Search' },
      { path: 'blog/archive', loadComponent: () => import('./pages').then((m) => m.ArchivePage), title: 'Archives' },
      {
        path: 'blog/archive/:slug',
        loadComponent: () => import('./pages').then((m) => m.FacetListPage),
        data: { facet: 'archive' },
        title: 'Archive',
      },
      {
        path: 'blog/category/:slug',
        loadComponent: () => import('./pages').then((m) => m.FacetListPage),
        data: { facet: 'category' },
        title: 'Category',
      },
      {
        path: 'blog/tag/:slug',
        loadComponent: () => import('./pages').then((m) => m.FacetListPage),
        data: { facet: 'tag' },
        title: 'Tag',
      },
      {
        path: 'blog/author/:slug',
        loadComponent: () => import('./pages').then((m) => m.FacetListPage),
        data: { facet: 'author' },
        title: 'Author',
      },
      {
        path: 'blog/post/:slug',
        loadComponent: () => import('./pages').then((m) => m.PostDetailPage),
        title: 'Post',
      },
      { path: 'about', loadComponent: () => import('./pages').then((m) => m.StaticPage), data: { page: 'about' }, title: 'About' },
      { path: 'contact', loadComponent: () => import('./pages').then((m) => m.StaticPage), data: { page: 'contact' }, title: 'Contact' },
      { path: 'privacy', loadComponent: () => import('./pages').then((m) => m.StaticPage), data: { page: 'privacy' }, title: 'Privacy' },
      { path: 'terms', loadComponent: () => import('./pages').then((m) => m.StaticPage), data: { page: 'terms' }, title: 'Terms' },
      { path: 'newsletter', loadComponent: () => import('./pages').then((m) => m.StaticPage), data: { page: 'newsletter' }, title: 'Newsletter' },
    ],
  },
];
