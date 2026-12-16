import { Component, inject, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardTitle } from '@angular/material/card';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router } from '@angular/router';
import { APP_ROUTE_LINKS } from '../../../../app.constants';
import { ToastService } from '@core/services';
import { Post } from '@features/posts/models';
import { PostService } from '@features/posts/services';

@Component({
  selector: 'app-post-edit',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCard,
    MatCardTitle,
    MatCardContent,
    MatFormField,
    MatLabel,
    MatInput,
    MatSlideToggle,
    MatButton,
    NgIf,
    MatError,
  ],
  templateUrl: './post-edit.page.html',
  styleUrl: './post-edit.page.css',
})
export class PostEditComponent implements OnInit {
  post: Post | undefined;
  readonly appLinks = APP_ROUTE_LINKS;

  private readonly postService = inject(PostService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly postForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
    excerpt: ['', Validators.required],
    description: ['', Validators.required],
    is_published: [false],
  });

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    if (!id) {
      this.toast.showToast('Invalid post ID.', 'error');
      return;
    }

    this.postService.getPost(id).subscribe({
      next: (post) => {
        this.post = post;
        if (!post) {
          this.toast.showToast('Post not found.', 'error');
          return;
        }
        this.postForm.patchValue({
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          description: post.description,
          is_published: post.is_published,
        });
      },
      error: (error: unknown) => {
        console.error('Error fetching post:', error);
        this.toast.showToast('Error loading post. Please try again.', 'error');
      },
    });
  }

  onSubmit(): void {
    if (this.postForm.invalid || !this.post) {
      this.toast.showToast('Please fill all required fields.', 'warning');
      return;
    }

    const value = this.postForm.getRawValue();
    const updatedPost: Post = {
      ...this.post,
      title: value.title,
      slug: value.slug,
      excerpt: value.excerpt,
      description: value.description,
      is_published: value.is_published,
      updated_at: new Date(),
    };

    this.postService.updatePost(updatedPost).subscribe({
      next: () => {
        this.router.navigate([APP_ROUTE_LINKS.root]);
        this.toast.showToast('Post updated successfully!', 'success');
      },
      error: (error: unknown) => {
        console.error('Error updating post:', error);
        this.toast.showToast('Error updating post. Please try again.', 'error');
      },
    });
  }

  onCancel(): void {
    this.router.navigate([APP_ROUTE_LINKS.root]);
    this.toast.showToast('Edit canceled.', 'warning');
  }
}
