import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectSiteSettings } from '@features/settings';
import { selectTheme, UiActions } from '@features/ui';

/** Public shell with site navigation, dark-mode toggle and a newsletter CTA. */
@Component({
  selector: 'app-blog-layout',
  standalone: true,
  imports: [AsyncPipe, RouterLink, RouterLinkActive, RouterOutlet, MatButtonModule, MatIconModule, MatToolbarModule],
  templateUrl: './blog-layout.component.html',
  styleUrl: './blog-layout.component.css',
})
export class BlogLayoutComponent {
  private readonly store = inject(Store);
  /** Site title and tagline from settings. */
  readonly settings$ = this.store.select(selectSiteSettings);
  /** Active colour theme from the ui slice. */
  readonly theme$ = this.store.select(selectTheme);

  /** Toggles the light/dark theme through the ui slice. */
  toggleTheme(): void {
    this.store.dispatch(UiActions.toggleTheme());
  }
}
