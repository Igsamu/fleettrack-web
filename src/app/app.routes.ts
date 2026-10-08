import { Routes } from '@angular/router';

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
];