
/**
 * Modos de funcionamiento de un formulario.
 */
export enum FORM_MODE {
  CREATE = 'create',
  EDIT = 'edit',
  SHOW = 'show',
}
export type FormMode = typeof FORM_MODE[keyof typeof FORM_MODE];
