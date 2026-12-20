import { TechnicalRole } from '../../technical-roles/models/technical-role.model';

export interface FunctionalRole {
  id: number;
  name: string;
  description: string;
  technicalRoles: TechnicalRole[];
}

export interface FunctionalRoleBasic {
  id: number;
  name: string;
}
