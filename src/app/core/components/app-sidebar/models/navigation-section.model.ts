import { NavigationItem } from './navigation-item.model';

/**
 * Represents a section of the application navigation menu.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface NavigationSection {
  /** Unique identifier of the navigation section. */
  id: string;

  /** Translation key used to display the section title. */
  label: string;

  /** Navigation items belonging to this section. */
  items: NavigationItem[];
}
