import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login';

/** Routes owned by the auth feature. */
export const AUTH_ROUTES: Routes = [
  { path: '', component: LoginComponent },
];
