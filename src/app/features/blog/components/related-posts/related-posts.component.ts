import { Component, Input } from '@angular/core';
import { BlogPostView } from '../../models';
import { PostCardComponent } from '../post-card';

/** Up-to-three related posts sharing the same category. */
@Component({
  selector: 'app-related-posts',
  standalone: true,
  imports: [PostCardComponent],
  template: `
    <section class="related">
      <h2>Related posts</h2>
      @if (posts.length) {
        <div class="grid">
          @for (post of posts; track post.id) {
            <app-post-card [post]="post"></app-post-card>
          }
        </div>
      } @else {
        <p class="empty">No related posts yet.</p>
      }
    </section>
  `,
  styles: [
    `
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; }
      .empty { color: #6b7280; }
    `,
  ],
})
export class RelatedPostsComponent {
  /** Pre-filtered related posts. */
  @Input() posts: BlogPostView[] = [];
}
