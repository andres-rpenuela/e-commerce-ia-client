import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';

/**
 * Obtiene el tipo del objeto completo ICON_SOLID.
 *
 * Permite representar el catálogo de iconos conservando sus claves
 * y sus valores literales.
 *
 * Ejemplo:
 * const icons: IconSolid = ICON_SOLID;
 *
 * @see ICON_SOLID
 */
export type IconSolid = typeof ICON_SOLID;

/**
 * Obtiene la unión de las claves disponibles en ICON_SOLID.
 *
 * Permite restringir una variable o parámetro a los nombres
 * de iconos existentes en el catálogo.
 *
 * Ejemplo:
 * const iconName: IconSolidName = 'SITEMAP';
 *
 * @see ICON_SOLID
 */
export type IconSolidName = keyof typeof ICON_SOLID;

/*
 * CASO PRÁCTICO DE USO EN ANGULAR
 *
 * TypeScript:
 *
 * import { ICON_SOLID, IconSolidName } from '@shared/constants/icon-font-awesome.data';
 *
 * protected readonly ICON_SOLID = ICON_SOLID;
 * protected readonly iconName: IconSolidName = 'SITEMAP';
 *
 * HTML:
 *
 * <!-- Acceso directo al catálogo -->
 * <i [class]="ICON_SOLID.PLUS" aria-hidden="true"></i>
 *
 * <!-- Acceso dinámico mediante el nombre -->
 * <i [class]="ICON_SOLID[iconName]" aria-hidden="true"></i>
 *
 * DIFERENCIA:
 * - IconSolid: representa el catálogo completo de iconos.
 * - IconSolidName: representa las claves disponibles del catálogo.
 */
