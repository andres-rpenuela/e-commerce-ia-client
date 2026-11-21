import {
  TechnicalRole,
  TechnicalRoleBasic,
} from '../../technical-roles/models/technical-role.model';
import { TechnicalRoleForm } from '../../technical-roles/models/technical-role-edit-response.model';

export interface TechnicalRoleBasicCache {
  data: TechnicalRoleBasic[];
  timestamp: number;
}

export interface TechnicalRoleCache {
  data: TechnicalRole;
  timestamp: number;
}

export interface CreateAndUpdateTechnicalRoleFormCache {
  data: TechnicalRoleForm;
  timestamp: number;
}
