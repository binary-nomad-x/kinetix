import { Component, Input } from '@angular/core';
import { BlogPostView } from '../../models';
import { PostCardComponent } from '../post-card';

/** Responsive grid of post cards with an empty-state message. */
@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [PostCardComponent],
  templateUrl: './post-list.component.html',
  styleUrl: './post-list.component.css',
})
export class PostListComponent {
  /** Posts to render. */
  @Input() posts: BlogPostView[] = [];
  /** Message shown when the list is empty. */
  @Input() emptyMessage = 'No posts found.';
}
