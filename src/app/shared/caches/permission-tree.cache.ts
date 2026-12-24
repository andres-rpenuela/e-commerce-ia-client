import { PermissionTree } from '../../roles/permissions/models/permission-tree.model';

export interface PermissionTreeCache {
  data: PermissionTree[];
  timestamp: number;
}
