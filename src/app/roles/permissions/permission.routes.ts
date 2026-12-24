import { Routes } from '@angular/router';
import { PermissionsPageComponent } from './pages/main/permission.page';
import { CreatePermissionComponent } from './features/create-permission/create-permission.component';

export const PERMISSION_ROUTES: Routes = [
  {
    path: 'permissions',
    component: PermissionsPageComponent,
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full'
      },
      {
        path: 'create',
        component: CreatePermissionComponent
      },
      {
        path: 'list',
        loadComponent: () => import('./features/list-permission/list-permission.component').then(m => m.ListPermissionComponent)
      },
      // {
      //   path: ':id', // Ruta para ver un permiso específico
      //   loadComponent: () => import('./features/view-permission/view-permission.components').then(m => m.ViewPermissionComponent)
      // }
      // Aquí añadiremos list y view.
    ]
  }
  /*
  {
    path: '',
    loadComponent: () =>
      import('./pages/permission-tree-pages/permission-tree-pages')
        .then(m => m.PermissionTreePage)
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./pages/permission-form-pages/permission-form-pages')
        .then(m => m.PermissionFormPage)
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./pages/permission-form-pages/permission-form-pages')
        .then(m => m.PermissionFormPage)
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/permission-detail-pages/permission-detail-pages')
        .then(m => m.PermissionDetailPage)
  }*/
];
