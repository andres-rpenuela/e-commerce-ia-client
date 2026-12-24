import { FunctionalRoleBasic } from '../../funtional-roles/models/functional-role.model';

/**
 * Represents a context role.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface ContextRole {
  id: number;
  contextType: string;
  code: string;
  name: string;
  description: string;
  functionalRoles: FunctionalRoleBasic[];
}

/**
 * Represents the basic information of a context role.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface ContextRoleBasic {
  id: number;
  name: string;
  description: string;
}
