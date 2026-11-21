import { FIELD } from '@shared/types/translation-field.type';

/**
 * Representa un campo de traducción.
 */
export interface TranslationFieldInput {
  field: FIELD;
  value: string;
}

/**
 * Representa una traducción agrupada por idioma.
 */
export interface TranslationInput {
  localeId: number;
  fields: TranslationFieldInput[];
}

/**
 * Representa una traducción individual sin agrupar por idioma.
 *
 * Equivalente a:
 * ```typescript
 * {
 *   localeId: number;
 *   field: FIELD;
 *   value: string;
 * }
 * ```
 *
 * Se obtiene combinando las propiedades de {@link TranslationFieldInput}
 * con el identificador del idioma.
 */
export type FlatTranslationInput = TranslationFieldInput & {
  localeId: number;
};
