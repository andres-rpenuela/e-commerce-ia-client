
/**
 * Catálogo centralizado de iconos sólidos de Font Awesome.
 *
 * Agrupa los iconos utilizados por la aplicación para mantener
 * una nomenclatura coherente y evitar la duplicación de clases
 * en los componentes.
 *
 * Las clases pueden combinarse con las utilidades de Tailwind
 * para adaptar su presentación al tema activo.
 *
 * @see https://fontawesome.com/search
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export const ICON_SOLID = {

  // ============================================================
  // CRUD / DATA OPERATIONS
  // ============================================================

  /** Añadir o crear un elemento. */
  PLUS: 'fa-solid fa-plus',

  /** Editar un elemento existente. */
  PENCIL: 'fa-solid fa-pen',

  /** Eliminar un elemento. */
  TRASH: 'fa-solid fa-trash',

  /** Guardar los cambios realizados. */
  FLOPPY_DISK: 'fa-solid fa-floppy-disk',


  // ============================================================
  // SEARCH / FILTERS
  // ============================================================

  /** Buscar elementos o información. */
  MAGNIFYING_GLASS: 'fa-solid fa-magnifying-glass',

  /** Configurar filtros u opciones de búsqueda. */
  SLIDERS: 'fa-solid fa-sliders',


  // ============================================================
  // VISIBILITY / PREVIEW
  // ============================================================

  /** Mostrar información o visualizar un elemento. */
  EYE: 'fa-solid fa-eye',

  /** Ocultar información o desactivar su visualización. */
  EYE_SLASH: 'fa-solid fa-eye-slash',


  // ============================================================
  // SECURITY / ACCESS CONTROL
  // ============================================================

  /** Representar protección o seguridad. */
  SHIELD: 'fa-solid fa-shield',

  /** Representar seguridad y protección avanzada. */
  SHIELD_HALVED: 'fa-solid fa-shield-halved',

  /** Representar la seguridad de un usuario. */
  USER_SHIELD: 'fa-solid fa-user-shield',

  /** Representar un recurso bloqueado o protegido. */
  LOCK: 'fa-solid fa-lock',

  /** Representar un recurso desbloqueado. */
  UNLOCK: 'fa-solid fa-unlock',

  /** Representar una clave o credencial de acceso. */
  KEY: 'fa-solid fa-key',


  // ============================================================
  // USERS / ORGANIZATIONS
  // ============================================================

  /** Representar un usuario individual. */
  USER: 'fa-solid fa-user',

  /** Representar un conjunto de usuarios. */
  USERS: 'fa-solid fa-users',

  /** Representar la configuración o administración de usuarios. */
  USER_GEAR: 'fa-solid fa-user-gear',

  /** Representar un grupo de usuarios o roles funcionales. */
  USER_GROUP: 'fa-solid fa-user-group',

  /** Representar una organización o entidad empresarial. */
  BUILDING: 'fa-solid fa-building',


  // ============================================================
  // ACL / PERMISSIONS / HIERARCHY
  // ============================================================

  /** Representar una estructura jerárquica o árbol de permisos. */
  SITEMAP: 'fa-solid fa-sitemap',

  /** Representar relaciones entre entidades o elementos. */
  DIAGRAM_PROJECT: 'fa-solid fa-diagram-project',

  /** Representar una lista de comprobación o permisos. */
  LIST_CHECK: 'fa-solid fa-list-check',

  /** Mostrar información adicional o contextual. */
  CIRCLE_INFO: 'fa-solid fa-circle-info',

  /** Representar una carpeta o agrupación de elementos. */
  FOLDER: 'fa-solid fa-folder',

  /** Representar una carpeta abierta o su contenido. */
  FOLDER_OPEN: 'fa-solid fa-folder-open',

  /** Representar un grupo o conjunto de elementos relacionados. */
  LAYER_GROUP: 'fa-solid fa-layer-group',

  // ============================================================
  // TREE / NAVIGATION
  // ============================================================

  /** Expandir un elemento o indicar navegación hacia la derecha. */
  CHEVRON_RIGHT: 'fa-solid fa-chevron-right',

  /** Contraer un elemento o indicar navegación hacia abajo. */
  CHEVRON_DOWN: 'fa-solid fa-chevron-down',

  /** Indicar un nodo hijo dentro de una estructura jerárquica. */
  ANGLE_RIGHT: 'fa-solid fa-angle-right',

  /** Volver a la vista o al elemento anterior. */
  ARROW_LEFT: 'fa-solid fa-arrow-left',

  /** Avanzar a la vista o al elemento siguiente. */
  ARROW_RIGHT: 'fa-solid fa-arrow-right',

  /** Indicar navegación hacia la izquierda. */
  CHEVRON_LEFT: 'fa-solid fa-chevron-left',


  // ============================================================
  // LANGUAGES / INTERNATIONALIZATION
  // ============================================================

  /** Representar idiomas o traducciones. */
  LANGUAGE: 'fa-solid fa-language',

  /** Representar internacionalización o ámbito global. */
  GLOBE: 'fa-solid fa-globe',


  // ============================================================
  // DATA / CONTENT
  // ============================================================

  /** Representar código fuente o contenido técnico. */
  CODE: 'fa-solid fa-code',

  /** Representar texto o alineación de contenido. */
  ALIGN_LEFT: 'fa-solid fa-align-left',

  /** Representar una etiqueta o clasificación. */
  TAG: 'fa-solid fa-tag',

  /** Identificar un campo obligatorio. */
  ASTERISK: 'fa-solid fa-asterisk',

  /** Representar un identificador o referencia numérica. */
  HASHTAG: 'fa-solid fa-hashtag',


  // ============================================================
  // STATUS / FEEDBACK
  // ============================================================

  /** Indicar una acción completada correctamente. */
  CHECK: 'fa-solid fa-check',

  /** Indicar que todos los elementos están comprobados. */
  CHECK_DOUBLE: 'fa-solid fa-check-double',

  /** Indicar una operación confirmada correctamente. */
  CIRCLE_CHECK: 'fa-solid fa-circle-check',

  /** Indicar un error o una operación fallida. */
  CIRCLE_XMARK: 'fa-solid fa-circle-xmark',

  /** Indicar una incidencia o situación que requiere atención. */
  CIRCLE_EXCLAMATION: 'fa-solid fa-circle-exclamation',

  /** Identificar un elemento seleccionado. */
  CIRCLE_DOT: 'fa-solid fa-circle-dot',

  /** Advertir de una situación potencialmente problemática. */
  TRIANGLE_EXCLAMATION: 'fa-solid fa-triangle-exclamation',


  // ============================================================
  // GENERAL / ACTIONS
  // ============================================================

  /** Cerrar una ventana, diálogo o acción. */
  XMARK: 'fa-solid fa-xmark',

  /** Mostrar opciones o acciones adicionales. */
  ELLIPSIS: 'fa-solid fa-ellipsis',

  /** Representar la página principal o inicio. */
  HOUSE: 'fa-duotone fa-solid fa-house',

  /** Representar una bandeja de entrada vacía o ausencia de elementos. */
  INBOX: 'fa-solid fa-inbox',

} as const;


/**
 * Tipo unión que representa cualquiera de las clases de iconos
 * disponibles en el catálogo ICON_SOLID.
 *
 * Permite restringir las propiedades de los componentes a los
 * iconos definidos centralmente.
 *
 * @example
 * const icon: IconFontAwesome = ICON_SOLID.SITEMAP;
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export type IconFontAwesome =
  typeof ICON_SOLID[keyof typeof ICON_SOLID];


/**
 * Ejemplo de utilización en una plantilla Angular:
 *
 * <i
 *   [class]="ICON_SOLID.SITEMAP + ' text-brand'"
 *   aria-hidden="true"
 * ></i>
 *
 * La clase text-brand aplica el color principal definido
 * por el tema activo de la aplicación.
 */
