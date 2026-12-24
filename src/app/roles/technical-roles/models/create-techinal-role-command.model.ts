import { TranslationInput } from '@shared/models/translation-input.model';

export interface CreateTechnicalRoleCommand {
  code: string;
  translations: TranslationInput[];
  permissionIds: number[];
}
