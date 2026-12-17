import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { RouterLink } from '@angular/router';
import { BlogPostView } from '../../models';

/** Summary card used on the home page and all list views. */
@Component({
  selector: 'app-post-card',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, MatButtonModule, MatCardModule, MatChipsModule],
  templateUrl: './post-card.component.html',
  styleUrl: './post-card.component.css',
})
export class PostCardComponent {
  /** Post shown by this card. */
  @Input({ required: true }) post!: BlogPostView;
  /** Renders a denser layout for sidebar-like collections. */
  @Input() compact = false;

  /** Route to the full post. */
  get postUrl(): string[] {
    return ['/blog/post', this.post.slug];
  }

  /** Route to the post category. */
  get categoryUrl(): string[] {
    return ['/blog/category', this.post.categorySlug];
  }

  /** Route to the post author. */
  get authorUrl(): string[] {
    return ['/blog/author', this.post.authorSlug];
  }

  /** Alt text describing the post image instead of repeating the title alone. */
  get imageAlt(): string {
    return `Featured image for ${this.post.title}`;
  }

  /** Uses the longer description when a short excerpt is not available. */
  get excerptText(): string {
    return this.post.excerpt || this.post.description;
  }

  /** Route to a tag facet. */
  tagUrl(tag: { name: string; slug: string }): string[] {
    return ['/blog/tag', tag.slug];
  }
}
