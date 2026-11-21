import { TranslationInput } from '@shared/models/translation-input.model';

export interface TechnicalRoleForm {
  id: number | null,
  code: string,
  translations: TranslationInput[],
  permissionIds: number[]
}
