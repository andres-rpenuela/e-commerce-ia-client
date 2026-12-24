import { CONTEXT_TYPE } from '../types/context.type';
import { ContextOption } from '../models/context-option.model';

/**
 * Defines the available context type options.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export const CONTEXT_TYPE_OPTIONS = Object.values(CONTEXT_TYPE).map(value => ({
  value,
  label: `contextRole.contextType.${value.toLowerCase()}`,
})) satisfies ContextOption[];
