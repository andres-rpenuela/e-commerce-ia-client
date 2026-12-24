import { TranslationInput } from '@shared/models/translation-input.model';

export interface FunctionalRoleForm {
  id: number | null,
  code: string,
  translations: TranslationInput[],
  technicalRoleIds: number[]
}
