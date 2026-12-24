import { TranslationInput } from '@shared/models/translation-input.model';
import { ContextType } from '../types/context.type';

/**
 * Represents the form data required to create or edit a context role.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface ContextRoleForm {
  id: number | null;
  contextType: ContextType | null;
  code: string;
  translations: TranslationInput[],
  functionalRoleIds: number[];
}
