/**
 * Iconos sólidos de Font Awesome.
 *
 * @see https://fontawesome.com/search
 */
export const ICON_SOLID  = {

  // ============================================================
  // CRUD
  // ============================================================

  PLUS: 'fa-solid fa-plus',                         // ADD
  PENCIL: 'fa-solid fa-pen',                        // EDIT
  TRASH: 'fa-solid fa-trash',                       // REMOVE
  FLOPPY_DISK: 'fa-solid fa-floppy-disk',           // SAVE


  // ============================================================
  // SEARCH / FILTERS
  // ============================================================

  MAGNIFYING_GLASS: 'fa-solid fa-magnifying-glass', // SEARCH
  SLIDERS: 'fa-solid fa-sliders',                   // SETTINGS / FILTERS


  // ============================================================
  // VISIBILITY
  // ============================================================

  EYE: 'fa-solid fa-eye',                           // SHOW
  EYE_SLASH: 'fa-solid fa-eye-slash',               // HIDE


  // ============================================================
  // SECURITY / ACCESS CONTROL
  // ============================================================

  SHIELD: 'fa-solid fa-shield',                     // SHIELD
  SHIELD_HALVED: 'fa-solid fa-shield-halved',       // SECURITY
  USER_SHIELD: 'fa-solid fa-user-shield',           // USER SECURITY
  LOCK: 'fa-solid fa-lock',                         // LOCK
  UNLOCK: 'fa-solid fa-unlock',                     // UNLOCK
  KEY: 'fa-solid fa-key',                           // ACCESS


  // ============================================================
  // USERS / ORGANIZATIONS
  // ============================================================

  USER: 'fa-solid fa-user',                         // USER
  USERS: 'fa-solid fa-users',                       // USERS
  USER_GEAR: 'fa-solid fa-user-gear',               // USER SETTINGS
  BUILDING: 'fa-solid fa-building',                 // ORGANIZATION


  // ============================================================
  // ACL / PERMISSIONS / HIERARCHY
  // ============================================================

  SITEMAP: 'fa-solid fa-sitemap',                   // PERMISSION TREE
  DIAGRAM_PROJECT: 'fa-solid fa-diagram-project',   // RELATIONSHIPS
  LIST_CHECK: 'fa-solid fa-list-check',             // CHECKLIST
  CIRCLE_INFO: 'fa-solid fa-circle-info',           // INFORMATION
  FOLDER: 'fa-solid fa-folder',                     // FOLDER
  FOLDER_OPEN: 'fa-solid fa-folder-open',           // EMPTY / OPEN FOLDER


  // ============================================================
  // TREE / NAVIGATION
  // ============================================================

  CHEVRON_RIGHT: 'fa-solid fa-chevron-right',       // EXPAND
  CHEVRON_DOWN: 'fa-solid fa-chevron-down',         // COLLAPSE
  ANGLE_RIGHT: 'fa-solid fa-angle-right',           // CHILD NODE
  ARROW_LEFT: 'fa-solid fa-arrow-left',             // BACK
  ARROW_RIGHT: 'fa-solid fa-arrow-right',           // NEXT


  // ============================================================
  // LANGUAGES / INTERNATIONALIZATION
  // ============================================================

  LANGUAGE: 'fa-solid fa-language',                 // LANGUAGES
  GLOBE: 'fa-solid fa-globe',                       // GLOBAL / INTERNATIONALIZATION


  // ============================================================
  // DATA / CONTENT
  // ============================================================

  CODE: 'fa-solid fa-code',                         // CODE
  ALIGN_LEFT: 'fa-solid fa-align-left',             // TEXT ALIGNMENT
  TAG: 'fa-solid fa-tag',                           // LABEL
  ASTERISK: 'fa-solid fa-asterisk',                 // REQUIRED FIELD


  // ============================================================
  // STATUS / FEEDBACK
  // ============================================================

  CHECK: 'fa-solid fa-check',                       // SUCCESS
  CHECK_DOUBLE: 'fa-solid fa-check-double',         // ALL CHECKED
  CIRCLE_CHECK: 'fa-solid fa-circle-check',         // CONFIRMED
  CIRCLE_XMARK: 'fa-solid fa-circle-xmark',         // ERROR
  CIRCLE_EXCLAMATION: 'fa-solid fa-circle-exclamation', // ALERT
  CIRCLE_DOT: 'fa-solid fa-circle-dot',             // SELECTED
  TRIANGLE_EXCLAMATION: 'fa-solid fa-triangle-exclamation', // WARNING


  // ============================================================
  // GENERAL / ACTIONS
  // ============================================================

  XMARK: 'fa-solid fa-xmark',                       // CLOSE / CANCEL
  ELLIPSIS: 'fa-solid fa-ellipsis',                 // MORE OPTIONS
  HOUSE: 'fa-duotone fa-solid fa-house',            // HOUSE
  HASHTAG: 'fa-solid fa-hashtag',                   // #
  CHEVRON_LEFT: 'fa-solid fa-chevron-left',         // <-

} as const;

export type IconFontAwesome = typeof ICON_SOLID[keyof typeof ICON_SOLID];
/*
 * Example of use:
 *
 * <i
 *   [class]="ICON_SOLID.SITEMAP + ' text-brand'"
 *   aria-hidden="true"
 * ></i>
 *
 * `text-brand` applies the primary color defined by the theme.
 */
