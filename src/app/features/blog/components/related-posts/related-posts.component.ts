import { Component, Input } from '@angular/core';
import { EmptyStateComponent } from '@shared/components';
import { BlogPostView } from '../../models';
import { PostCardComponent } from '../post-card';

/** Up-to-three related posts sharing the same category. */
@Component({
  selector: 'app-related-posts',
  standalone: true,
  imports: [PostCardComponent, EmptyStateComponent],
  templateUrl: './related-posts.component.html',
  styleUrl: './related-posts.component.css',
})
export class RelatedPostsComponent {
  /** Pre-filtered related posts. */
  @Input() posts: BlogPostView[] = [];
  /** Heading for the related-posts section. */
  @Input() heading = 'Related posts';
}
