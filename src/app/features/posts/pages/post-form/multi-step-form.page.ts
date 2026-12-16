import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardTitle } from '@angular/material/card';
import { MatStep, MatStepper, MatStepperModule } from '@angular/material/stepper';
import { Router } from '@angular/router';
import { Step1Component, Step2Component } from '@features/posts/components/form-steps';
import { Post } from '@features/posts/models';
import { POSTS_ROUTE_LINKS } from '@features/posts/posts.constants';
import { PostService } from '@features/posts/services';

@Component({
  selector: 'app-multi-step-post-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatStepperModule,
    MatCard,
    MatCardTitle,
    MatCardContent,
    MatStep,
    MatStepper,
    Step1Component,
    Step2Component,
  ],
  templateUrl: './multi-step-form.page.html',
  styleUrl: './multi-step-form.page.css',
})
export class MultiStepPostFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly postService = inject(PostService);
  private readonly router = inject(Router);

  readonly masterForm = this.fb.nonNullable.group({
    step1: this.fb.nonNullable.group({
      title: ['', Validators.required],
      slug: ['', Validators.required],
    }),
    step2: this.fb.nonNullable.group({
      excerpt: ['', Validators.required],
      description: ['', Validators.required],
      is_published: [false],
    }),
  });
  readonly links = POSTS_ROUTE_LINKS;

  activeStepIndex = 0;
  isLinear = true;

  get step1Form() {
    return this.masterForm.controls.step1;
  }

  get step2Form() {
    return this.masterForm.controls.step2;
  }

  nextStep(): void {
    if (this.activeStepIndex < 1 && this.masterForm.controls[this.getStepName()].valid) {
      this.activeStepIndex++;
    }
  }

  previousStep(): void {
    if (this.activeStepIndex > 0) {
      this.activeStepIndex--;
    }
  }

  onSubmit(): void {
    if (this.masterForm.invalid) return;

    const step1 = this.step1Form.getRawValue();
    const step2 = this.step2Form.getRawValue();
    const post: Post = {
      id: 0,
      title: step1.title,
      slug: step1.slug,
      excerpt: step2.excerpt,
      description: step2.description,
      is_published: step2.is_published,
      created_at: new Date(),
      updated_at: new Date(),
    };

    this.postService.addPost(post).subscribe({
      next: () => this.router.navigate([this.links.list]),
      error: (error: unknown) => console.error('Error creating post:', error),
    });
  }

  private getStepName(): 'step1' | 'step2' {
    return this.activeStepIndex === 0 ? 'step1' : 'step2';
  }
}
