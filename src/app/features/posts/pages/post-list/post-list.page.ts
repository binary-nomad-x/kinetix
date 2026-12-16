import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Post } from '@features/posts/models';
import { POSTS_ROUTE_LINKS } from '@features/posts/posts.constants';
import { PostService } from '@features/posts/services';

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
    DatePipe,
  ],
  templateUrl: './post-list.page.html',
  styleUrl: './post-list.page.css',
})
export class PostListComponent implements OnInit {
  posts: Post[] = [];
  dataSource = new MatTableDataSource<Post>(this.posts);
  readonly links = POSTS_ROUTE_LINKS;

  displayedColumns: string[] = [
    'id',
    'title',
    'slug',
    'excerpt',
    'description',
    'is_published',
    'created_at',
    'actions',
  ];

  private readonly postService = inject(PostService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadPosts();
  }

  loadPosts(): void {
    this.postService.getPosts().subscribe((posts) => {
      this.posts = posts.reverse();
      this.dataSource.data = this.posts;
    });
  }

  deletePost(id: number | string): void {
    this.postService.deletePost(id).subscribe(() => {
      this.loadPosts();
      this.showNotification('Post deleted successfully', 'undo');
    });
  }

  openPostDetail(post: Post): void {
    if (!post) return;
    this.router.navigate(this.links.detail(post.id));
  }

  showNotification(message: string, action: string = 'Close'): void {
    this.snackBar.open(message, action, {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['custom-snackbar'],
    });
  }
}
