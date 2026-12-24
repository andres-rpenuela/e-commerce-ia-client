/**
 * Represents an item in the application navigation menu.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export interface NavigationItem {
  /** Unique identifier of the navigation item. */
  id: string;

  /** Translation key used to display the navigation label. */
  label: string;

  /** Router destination. */
  route: string;

  /** Font Awesome icon class. */
  icon: string;
}
