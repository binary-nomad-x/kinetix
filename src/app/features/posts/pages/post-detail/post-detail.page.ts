import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardSubtitle,
  MatCardTitle,
} from '@angular/material/card';
import { MatButton } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Post } from '@features/posts/models';
import { POSTS_ROUTE_LINKS } from '@features/posts/posts.constants';
import { PostService } from '@features/posts/services';
import { PostDetailDialogComponent } from '@features/posts/components/post-detail-dialog';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [
    MatDialogModule,
    MatButton,
    MatCard,
    MatCardTitle,
    MatCardSubtitle,
    MatCardContent,
    MatCardActions,
    RouterLink,
    DatePipe,
  ],
  templateUrl: './post-detail.page.html',
  styleUrl: './post-detail.page.css',
})
export class PostDetailComponent implements OnInit {
  post: Post | undefined;
  readonly links = POSTS_ROUTE_LINKS;

  private readonly postService = inject(PostService);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.postService.getPost(id).subscribe({
        next: (post) => (this.post = post),
        error: (error: unknown) => console.error('Error fetching post:', error),
      });
    } else {
      console.error('Invalid post ID.');
    }
  }

  openDialog(): void {
    if (this.post) {
      this.dialog.open(PostDetailDialogComponent, {
        data: { post: this.post },
        width: '600px',
        maxWidth: '90vw',
        panelClass: 'post-detail-dialog',
      });
    }
  }
}
