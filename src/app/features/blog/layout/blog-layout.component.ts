import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectSiteSettings } from '@features/settings';

/** Public shell with site navigation and a newsletter call to action. */
@Component({
  selector: 'app-blog-layout',
  standalone: true,
  imports: [AsyncPipe, RouterLink, RouterLinkActive, RouterOutlet, MatButtonModule, MatToolbarModule],
  templateUrl: './blog-layout.component.html',
  styleUrl: './blog-layout.component.css',
})
export class BlogLayoutComponent {
  private readonly store = inject(Store);
  /** Site title and tagline from settings. */
  readonly settings$ = this.store.select(selectSiteSettings);
}
