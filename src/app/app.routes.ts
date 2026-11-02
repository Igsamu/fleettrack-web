import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'auth/register-organization',
    loadComponent: () =>
      import('./features/auth/register-organization/register-organization').then(
        (m) => m.RegisterOrganization
      ),
  },
  {
    path: 'owner-portal/dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/owner-portal/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'owner-portal/vehicles/new',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/components/add-vehicle/add-vehicle').then((m) => m.AddVehicle),
  },
];