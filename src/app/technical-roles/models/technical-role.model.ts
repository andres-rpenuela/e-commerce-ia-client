import { PermissionTree } from '../../permissions/models/permission-tree.model';

export interface TechnicalRole {
  description: string;
  id:          number;
  name:        string;
  permissions: PermissionTree[];
}

export interface TechnicalRoleBasic{
  id: number;
  name: string;
}
