import { Routes } from '@angular/router';
import { FormMode } from '@shared/types/form-mode.type';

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
      }
      // {
      //   path: 'create',
      //   loadComponent: () => import('./features/form/technical-role-form.components'),
      //   data: { mode: FormMode.CREATE },
      // },
      // {
      //   path: 'edit/:id',
      //   loadComponent: () => import('./features/form/technical-role-form.components'),
      //   data: { mode: FormMode.EDIT },
      // },
      // {
      //   path: 'show/:id',
      //   loadComponent: () => import('./features/detail/technical-role-detail.components'),
      //   data: { mode: FormMode.SHOW },
      // }
    ],
  }
];
