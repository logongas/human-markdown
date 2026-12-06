import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./shared/common/main-layout/main-layout').then((m) => m.MainLayout),
    children: [{ path: '', pathMatch: 'full', redirectTo: 'progreso' }],
  },
  { path: '**', redirectTo: 'progreso' },
];
