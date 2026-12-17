import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Component, ElementRef, HostListener, inject, ViewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectSiteSettings } from '@features/settings';
import { selectTheme, UiActions } from '@features/ui';
import { ImageFallbackDirective } from '@shared/directives/image-fallback.directive';
import { NewsletterFormComponent } from '../components';
import { BlogDataService } from '../services';

/** Public shell with a logo bar, category navigation, sidebar and dark footer. */
@Component({
  selector: 'app-blog-layout',
  standalone: true,
  imports: [
    AsyncPipe,
    DecimalPipe,
    ReactiveFormsModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatButtonModule,
    MatIconModule,
    ImageFallbackDirective,
    NewsletterFormComponent,
  ],
  templateUrl: './blog-layout.component.html',
  styleUrl: './blog-layout.component.css',
})
export class BlogLayoutComponent {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly data = inject(BlogDataService);

  /** Site title and tagline from settings. */
  readonly settings$ = this.store.select(selectSiteSettings);
  /** Active colour theme from the ui slice. */
  readonly theme$ = this.store.select(selectTheme);
  /** Categories derived from published posts, used by the navbar. */
  readonly categories$ = this.data.categories$;
  /** Tags derived from published posts, used by the sidebar cloud. */
  readonly tags$ = this.data.tags$;
  /** Most-read published posts, used by the sidebar list. */
  readonly popular$ = this.data.trendingPosts$;
  /** Header search query. */
  readonly searchForm = this.formBuilder.nonNullable.group({ term: [''] });
  /** Copyright year shown in the footer. */
  readonly currentYear = new Date().getFullYear();
  /** Exact-match options keep Home active only on the root route. */
  readonly homeLinkOptions = { exact: true };
  /** Whether the small-screen navigation is expanded. */
  menuOpen = false;

  @ViewChild('menuToggle') private readonly menuToggle?: ElementRef<HTMLButtonElement>;

  /** Toggles the light/dark theme through the ui slice. */
  toggleTheme(): void {
    this.store.dispatch(UiActions.toggleTheme());
  }

  /** Opens or closes the compact navigation. */
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  /** Closes the compact navigation after a link is chosen. */
  closeMenu(): void {
    this.menuOpen = false;
  }

  /** Navigates to the existing search route with the entered term. */
  submitSearch(): void {
    const term = this.searchForm.getRawValue().term.trim();
    void this.router.navigate(['/blog/search'], { queryParams: term ? { q: term } : {} });
  }

  /** Restores focus to the menu button when Escape closes the navigation. */
  @HostListener('document:keydown.escape')
  handleEscape(): void {
    if (!this.menuOpen) return;
    this.menuOpen = false;
    this.menuToggle?.nativeElement.focus();
  }
}
