import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { AdminSidebarComponent, AdminTopbarComponent } from '@features/admin/components';
import { selectIsAuthenticated } from '@features/auth';
import { selectSidebarOpen, UiActions } from '@features/ui';

/** Guarded admin shell with a collapsible sidenav and topbar. */
@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [AsyncPipe, MatSidenavModule, RouterOutlet, AdminSidebarComponent, AdminTopbarComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent {
  private readonly store = inject(Store);
  /** Sidebar visibility from the ui slice. */
  readonly sidebarOpen$ = this.store.select(selectSidebarOpen);
  /** Authentication flag; child routes render once signed in. */
  readonly authenticated$ = this.store.select(selectIsAuthenticated);

  /** Toggles the sidenav through the ui slice. */
  toggleSidebar(): void {
    this.store.dispatch(UiActions.toggleSidebar());
  }
}
