
/**
 * Modos de funcionamiento de un formulario.
 */
export enum FormMode {
  CREATE = 'create',
  EDIT = 'edit',
  SHOW = 'show',
}
export type FORM_MODE = typeof FormMode[keyof typeof FormMode];
