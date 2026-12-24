import { Routes } from '@angular/router';
import { FORM_MODE } from '@shared/types/form-mode.type';

export const TECHNICAL_ROLE_ROUTES: Routes = [
  {
    path: 'technical-role',
    loadComponent: () => import('./pages/main/technical-role-page.component'),
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full',
      },
      {
        path: 'list',
        loadComponent: () => import('./features/list/technical-role-list.component'),
      },
      {
        path: 'create',
        loadComponent: () => import('./features/form/technical-role-form.component'),
        data: { mode: FORM_MODE.CREATE },
      },
      {
        path: 'edit/:id',
        loadComponent: () => import('./features/form/technical-role-form.component'),
        data: { mode: FORM_MODE.EDIT },
      },
      {
        path: 'show/:id',
        loadComponent: () => import('./features/detail/technical-role-detail.component'),
        data: { mode: FORM_MODE.SHOW },
      }
    ],
  }
];
