import { Component, Input } from '@angular/core';
import { EmptyStateComponent, LoadingSpinnerComponent } from '@shared/components';
import { BlogPostView } from '../../models';
import { PostCardComponent } from '../post-card';

/** Responsive grid of post cards with empty and loading states. */
@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [PostCardComponent, EmptyStateComponent, LoadingSpinnerComponent],
  templateUrl: './post-list.component.html',
  styleUrl: './post-list.component.css',
})
export class PostListComponent {
  /** Posts to render. */
  @Input() posts: BlogPostView[] = [];
  /** Message shown when the list is empty. */
  @Input() emptyMessage = 'No posts found.';
  /** Shows a spinner while a parent loads the initial page of posts. */
  @Input() loading = false;
  /** Accessible heading for the list region. */
  @Input() heading = 'Published posts';
}
