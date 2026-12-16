import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlogPostView } from '../../models';

/** Author, category, date and reading-time strip for cards and detail pages. */
@Component({
  selector: 'app-post-meta',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <p class="meta">
      <a [routerLink]="['/blog/category', post.categorySlug]">{{ post.categoryName }}</a>
      <span aria-hidden="true">·</span>
      <time [attr.datetime]="post.publishedAt">{{ post.publishedAt | date: 'mediumDate' }}</time>
      <span aria-hidden="true">·</span>
      <span>{{ post.readingTime | number }} min read</span>
      <span aria-hidden="true">·</span>
      <a [routerLink]="['/blog/author', post.authorSlug]">{{ post.authorName }}</a>
    </p>
  `,
  styles: [
    `
      .meta { display: flex; gap: .4rem; flex-wrap: wrap; color: #6b7280; font-size: .85rem; }
      a { text-decoration: none; }
    `,
  ],
})
export class PostMetaComponent {
  /** Post whose metadata is rendered. */
  @Input({ required: true }) post!: BlogPostView;
}
