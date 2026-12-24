import { ContextType } from '../types/context.type';

/**
 * Represents an option for a context selector.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface ContextOption {
  readonly value: ContextType;
  readonly label: string;
}
