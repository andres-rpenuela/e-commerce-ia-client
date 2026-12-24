import { Routes } from '@angular/router';
import { FORM_MODE } from '@shared/types/form-mode.type';

export const FUNCTIONAL_ROLE_ROUTES: Routes = [
  {
    path: 'functional-role',
    loadComponent: () => import('./pages/main/functional-role-page.component'),
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full',
      },
      {
        path: 'list',
        loadComponent: () => import('./features/list/functional-role-list.component'),
      },
      {
        path: 'create',
        loadComponent: () => import('./features/form//functional-role-form.component'),
        data: { mode: FORM_MODE.CREATE },
      },
      {
        path: 'edit/:id',
        loadComponent: () => import('./features/form/functional-role-form.component'),
        data: { mode: FORM_MODE.EDIT },
      },
      {
        path: 'show/:id',
        loadComponent: () => import('./features/detail/functional-role-detail.component'),
        data: { mode: FORM_MODE.SHOW },
      }
    ],
  }
];
