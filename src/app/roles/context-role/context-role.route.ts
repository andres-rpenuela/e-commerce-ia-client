import { Routes } from '@angular/router';
import { FORM_MODE } from '@shared/types/form-mode.type';

export const CONTEXT_ROLE_ROUTES: Routes = [
  {
    path: 'context-role',
    loadComponent: () => import('./pages/main/context-role-page.component'),
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full',
      },
      {
        path: 'list',
        loadComponent: () => import('./features/list/context-role-list.component'),
      },
      {
        path: 'create',
        loadComponent: () => import('./features/form/context-role-form.component'),
        data: { mode: FORM_MODE.CREATE },
      },
      {
        path: 'edit/:id',
        loadComponent: () => import('./features/form/context-role-form.component'),
        data: { mode: FORM_MODE.EDIT },
      },
      {
        path: 'show/:id',
        loadComponent: () => import('./features/detail/context-role-detail.component'),
        data: { mode: FORM_MODE.SHOW },
      }
    ],
  },
];
