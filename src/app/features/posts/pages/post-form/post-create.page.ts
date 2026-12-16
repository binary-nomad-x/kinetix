import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardTitle } from '@angular/material/card';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { Router, RouterLink } from '@angular/router';
import { Post } from '@features/posts/models';
import { APP_ROUTE_LINKS } from '../../../../app.constants';
import { PostService } from '@features/posts/services';

@Component({
  selector: 'app-post-create',
  standalone: true,
  imports: [
    MatCard,
    MatCardTitle,
    MatCardContent,
    ReactiveFormsModule,
    MatFormField,
    MatSlideToggle,
    MatButton,
    MatInput,
    MatLabel,
    RouterLink,
  ],
  templateUrl: './post-create.page.html',
  styleUrl: './post-create.page.css',
})
export class PostCreateComponent {
  readonly appLinks = APP_ROUTE_LINKS;

  private readonly postService = inject(PostService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    slug: ['', Validators.required],
    excerpt: ['', Validators.required],
    description: ['', Validators.required],
    is_published: [false],
  });

  onSubmit(): void {
    if (this.form.invalid) return;

    const value = this.form.getRawValue();
    const newPost: Post = {
      id: 0,
      title: value.title,
      slug: value.slug,
      excerpt: value.excerpt,
      description: value.description,
      is_published: value.is_published,
      created_at: new Date(),
      updated_at: new Date(),
    };

    this.postService.addPost(newPost).subscribe(() => {
      this.router.navigate([APP_ROUTE_LINKS.root]);
    });
  }
}
