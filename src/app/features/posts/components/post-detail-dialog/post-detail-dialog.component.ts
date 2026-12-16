import { Component, Inject, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardSubtitle,
  MatCardTitle,
} from '@angular/material/card';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { Router } from '@angular/router';
import { Post } from '@features/posts/models';
import { POSTS_ROUTE_LINKS } from '@features/posts/posts.constants';

@Component({
  selector: 'app-post-detail-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    MatCard,
    MatIcon,
    MatIconButton,
    MatCardTitle,
    MatCardSubtitle,
    MatCardContent,
    MatCardActions,
    MatButton,
    MatSlideToggle,
    DatePipe,
  ],
  templateUrl: './post-detail-dialog.component.html',
  styleUrl: './post-detail-dialog.component.css',
})
export class PostDetailDialogComponent {
  protected readonly dialogRef = inject(MatDialogRef<PostDetailDialogComponent>);
  private readonly router = inject(Router);

  constructor(@Inject(MAT_DIALOG_DATA) public data: { post: Post }) {}

  navigateToEdit(): void {
    this.dialogRef.close();
    this.router.navigate(POSTS_ROUTE_LINKS.edit(this.data.post.id));
  }
}
