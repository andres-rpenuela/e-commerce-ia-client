import { NavigationSection } from '../models/navigation-section.model';
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';

/**
 * Defines the navigation sections available in the application.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export const NAVIGATION_SECTIONS: NavigationSection[] = [
  {
    id: 'access-control',
    label: 'navigation.sections.accessControl',
    items: [
      {
        id: 'context-role',
        label: 'navigation.contextRole',
        route: '/context-role',
        icon: ICON_SOLID.LAYER_GROUP
      },
      {
        id: 'functional-role',
        label: 'navigation.functionalRole',
        route: '/functional-role',
        icon: ICON_SOLID.SHIELD_HALVED
      },
      {
        id: 'technical-role',
        label: 'navigation.technicalRole',
        route: '/technical-role',
        icon: ICON_SOLID.USER_SHIELD
      },
      {
        id: 'permissions',
        label: 'navigation.permissions',
        route: '/permissions',
        icon: ICON_SOLID.KEY
      }
    ]
  }
];
