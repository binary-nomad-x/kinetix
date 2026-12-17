import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { EmptyStateComponent } from '@shared/components';

/** Fallback page for unmatched client routes. */
@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink, MatButtonModule, EmptyStateComponent],
  templateUrl: './not-found.page.html',
  styleUrl: './not-found.page.css',
})
export class NotFoundPage {
  private readonly router = inject(Router);

  /** Handles the empty-state action by returning to the blog index. */
  backToBlog(): void {
    void this.router.navigate(['/blog']);
  }
}
