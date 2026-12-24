import { FORM_MODE } from '@shared/types/form-mode.type';
import { PageHeaderActionType } from '@core/components/app-header/types/page-header-action.type';
import { IconFontAwesome } from '@shared/contants/icon-font-awesome.data';

/**
 * Acción de navegación disponible en la cabecera de una página.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface PageHeaderAction {
  /** Tipo de accion */
  type: PageHeaderActionType;

  /** Texto o clave de traducción de la acción. */
  label: string;

  /** Icono Font Awesome asociado a la acción. */
  icon?: IconFontAwesome;

  /** Ruta de navegación. */
  route?: string;

  /** Estilo visual de la acción. */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

  /** Indica si la acción está deshabilitada. */
  disabled?: boolean;
}

/**
 * Información dinámica que se muestra en la cabecera de una página.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface PageHeader {
  icon?: IconFontAwesome;
  title: string;
  subtitle?: string;
  totalItems?: number;
  loading?: boolean;
  formMode?: FORM_MODE;
  actions?: PageHeaderAction[];
}
