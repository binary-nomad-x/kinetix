import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/** Reader comment form; submissions are queued as pending. */
@Component({
  selector: 'app-comment-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './comment-form.component.html',
  styleUrl: './comment-form.component.css',
})
export class CommentFormComponent {
  /** Whether comments are enabled in site settings. */
  @Input() enabled = true;
  /** True while the parent is submitting a comment. */
  @Input() submitting = false;
  /** Optional server error message. */
  @Input() error = '';
  /** Emits the submitted comment fields. */
  @Output() readonly submitComment = new EventEmitter<{
    authorName: string;
    authorEmail: string;
    content: string;
  }>();

  /** Reactive form for a new comment. */
  readonly form = new FormBuilder().nonNullable.group({
    authorName: ['', [Validators.required, Validators.minLength(2)]],
    authorEmail: ['', [Validators.required, Validators.email]],
    content: ['', [Validators.required, Validators.minLength(3)]],
  });

  /** Emits valid values and resets the form. */
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitComment.emit(this.form.getRawValue());
    this.form.reset({ authorName: '', authorEmail: '', content: '' });
  }
}
