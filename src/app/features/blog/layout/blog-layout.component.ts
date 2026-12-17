import { AsyncPipe } from '@angular/common';
import { Component, ElementRef, HostListener, inject, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectSiteSettings } from '@features/settings';
import { selectTheme, UiActions } from '@features/ui';

/** Public shell with responsive navigation, theme toggle and site settings. */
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

  /** Restores focus to the menu button when Escape closes the navigation. */
  @HostListener('document:keydown.escape')
  handleEscape(): void {
    if (!this.menuOpen) return;
    this.menuOpen = false;
    this.menuToggle?.nativeElement.focus();
  }
}
