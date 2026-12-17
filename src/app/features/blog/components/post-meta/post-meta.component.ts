import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { BlogPostView } from '../../models';

/** Author, category, date, reading-time and view strip for cards and detail pages. */
@Component({
  selector: 'app-post-meta',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, MatIconModule],
  templateUrl: './post-meta.component.html',
  styleUrl: './post-meta.component.css',
})
export class PostMetaComponent {
  /** Post whose metadata is rendered. */
  @Input({ required: true }) post!: BlogPostView;

  /** Route to the post category. */
  get categoryUrl(): string[] {
    return ['/blog/category', this.post.categorySlug];
  }

  /** Route to the post author. */
  get authorUrl(): string[] {
    return ['/blog/author', this.post.authorSlug];
  }
}
