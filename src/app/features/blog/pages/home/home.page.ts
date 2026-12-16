import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { SettingsActions } from '@features/settings';
import { NewsletterFormComponent, PostListComponent } from '../../components';
import { BlogDataService } from '../../services';

/** Public home page with recent posts and a newsletter sign-up. */
@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [AsyncPipe, RouterLink, MatButtonModule, NewsletterFormComponent, PostListComponent],
  templateUrl: './home.page.html',
  styleUrl: './home.page.css',
})
export class HomePage {
  private readonly store = inject(Store);
  private readonly data = inject(BlogDataService);
  /** Six most recent published posts. */
  readonly latest$ = this.data.publishedPosts$;

  constructor() {
    this.store.dispatch(SettingsActions.loadSettings());
  }
}
