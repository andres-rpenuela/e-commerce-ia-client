import { Routes } from '@angular/router';
import { PERMISSION_ROUTES } from './roles/permissions/permission.routes';
import { TECHNICAL_ROLE_ROUTES } from './roles/technical-roles/technical-role.route';
import { FUNCTIONAL_ROLE_ROUTES } from './roles/funtional-roles/functional-role.route';
import { CONTEXT_ROLE_ROUTES } from './roles/context-role/context-role.route';


export const routes: Routes = [
  ...CONTEXT_ROLE_ROUTES,
  ...PERMISSION_ROUTES,
  ...TECHNICAL_ROLE_ROUTES,
  ...FUNCTIONAL_ROLE_ROUTES,
  {
    path: '',
    redirectTo: 'context-role',
    pathMatch: 'full'
  },
  {
    path: 'access-denied',
    loadComponent: () =>
      import('./shared/pages/access-denied/access-denied.page')
        .then(m => m.default)
  },
  {
    path: 'error',
    loadComponent: () =>
      import('./shared/pages/error-message/error-message.page')
        .then(m => m.default),
    data: {
      title: 'Error al cargar los permisos',
      message: 'No ha sido posible recuperar la información. Inténtalo de nuevo.'
    }
  }
];
