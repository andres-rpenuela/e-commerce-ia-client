import { Routes } from '@angular/router';
import { PERMISSION_ROUTES } from './permissions/permission.routes';
import { TECHNICAL_ROLE_ROUTES } from './technical-roles/technical-role.route';
import { FunctionalRoleService } from './funtional-roles/servicies/functional-role-service';
import { FUNCTIONAL_ROLE_ROUTES } from './funtional-roles/functional-role.route';


export const routes: Routes = [
  ...PERMISSION_ROUTES,
  ...TECHNICAL_ROLE_ROUTES,
  ...FUNCTIONAL_ROLE_ROUTES,
  {
    path: '',
    redirectTo: 'functional-role',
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
