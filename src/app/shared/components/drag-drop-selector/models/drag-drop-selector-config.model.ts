import { DragDropListConfig } from './drag-drop-list-config.model';

/**
 * Define la configuración general del selector Drag & Drop.
 *
 * Permite personalizar la presentación y el comportamiento
 * de las listas disponibles y seleccionadas.
 *
 * @since 1.0.0
 */
export interface DragDropSelectorConfig {

  /** Configuración de la lista de elementos disponibles. */
  readonly available: DragDropListConfig;

  /** Configuración de la lista de elementos seleccionados. */
  readonly selected: DragDropListConfig;

  /** Indica si se permite reordenar los elementos seleccionados. */
  readonly allowReorder: boolean;

  /** Indica si se permite seleccionar varios elementos a la vez. */
  readonly allowMultipleSelection: boolean;

  /** Indica si se muestran los controles de búsqueda. */
  readonly showSearch: boolean;
}
