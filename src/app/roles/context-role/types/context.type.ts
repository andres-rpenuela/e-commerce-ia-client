/**
 * Defines the available context types.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export const CONTEXT_TYPE = {
  ADMINISTRATION: 'ADMINISTRATION',
  IDENTITY_MANAGEMENT: 'IDENTITY_MANAGEMENT',
  ACCESS_CONTROL: 'ACCESS_CONTROL',
  RESOURCE_MANAGEMENT: 'RESOURCE_MANAGEMENT',
  OPERATIONS: 'OPERATIONS',
} as const;

/**
 * Represents a valid context type.
 */
export type ContextType =
  typeof CONTEXT_TYPE[keyof typeof CONTEXT_TYPE];
