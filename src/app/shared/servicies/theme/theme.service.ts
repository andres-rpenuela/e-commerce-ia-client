
import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  signal
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

/**
 * Temas disponibles en la aplicación.
 */
export type Theme = 'light' | 'dark';

/**
 * Gestiona el tema visual de la aplicación.
 *
 * Permite alternar entre los temas claro y oscuro, detectar
 * la preferencia del sistema y persistir la selección del usuario.
 *
 * Sincroniza la clase dark de Tailwind CSS con el atributo
 * data-theme de DaisyUI.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  // ============================================================
  // DEPENDENCIES
  // ============================================================

  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  // ============================================================
  // CONFIGURATION
  // ============================================================

  private readonly STORAGE_KEY = 'app-theme';

  // ============================================================
  // STATE
  // ============================================================

  /**
   * Estado interno del tema activo.
   */
  private readonly _theme = signal<Theme>('light');

  /**
   * Tema activo de solo lectura.
   */
  readonly theme = this._theme.asReadonly();

  /**
   * Indica si el tema oscuro está activo.
   */
  readonly isDark = computed(() => this._theme() === 'dark');

  /**
   * Media query para detectar la preferencia del sistema.
   */
  private mediaQuery: MediaQueryList | null = null;

  // ============================================================
  // INITIALIZATION
  // ============================================================

  constructor() {
    this.initializeTheme();
  }

  /**
   * Inicializa el tema de la aplicación.
   *
   * Prioridad:
   * 1. Preferencia guardada en localStorage.
   * 2. Preferencia del sistema operativo.
   * 3. Tema claro como alternativa.
   */
  private initializeTheme(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.mediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)'
    );

    const savedTheme = this.getStoredTheme();

    const initialTheme = savedTheme ?? this.getSystemTheme();

    this.applyTheme(initialTheme, false);

    this.registerSystemThemeListener();
  }

  // ============================================================
  // PUBLIC METHODS
  // ============================================================

  /**
   * Alterna entre el tema claro y oscuro.
   */
  toggleTheme(): void {
    const nextTheme: Theme = this.isDark() ? 'light' : 'dark';

    this.setTheme(nextTheme);
  }

  /**
   * Establece un tema específico.
   *
   * @param theme Tema que se desea activar.
   */
  setTheme(theme: Theme): void {
    this.applyTheme(theme, true);
  }

  /**
   * Restablece la preferencia del sistema operativo.
   *
   * Elimina la preferencia guardada y vuelve a utilizar
   * la configuración automática del sistema.
   */
  useSystemTheme(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch {
      // La aplicación puede continuar sin persistencia.
    }

    this.applyTheme(this.getSystemTheme(), false);
  }

  // ============================================================
  // THEME MANAGEMENT
  // ============================================================

  /**
   * Aplica el tema seleccionado a la aplicación.
   *
   * @param theme Tema que se va a aplicar.
   * @param persist Indica si debe guardarse la preferencia.
   */
  private applyTheme(theme: Theme, persist: boolean): void {
    this._theme.set(theme);

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const root = this.document.documentElement;

    // Tailwind CSS.
    root.classList.toggle('dark', theme === 'dark');

    // DaisyUI.
    root.setAttribute('data-theme', theme);

    if (persist) {
      try {
        localStorage.setItem(this.STORAGE_KEY, theme);
      } catch {
        // El cambio visual sigue funcionando sin localStorage.
      }
    }
  }

  /**
   * Recupera el tema guardado.
   *
   * @returns Tema guardado o null si no existe.
   */
  private getStoredTheme(): Theme | null {
    try {
      const storedTheme = localStorage.getItem(this.STORAGE_KEY);

      return storedTheme === 'light' || storedTheme === 'dark'
        ? storedTheme
        : null;
    } catch {
      return null;
    }
  }

  /**
   * Obtiene la preferencia del sistema operativo.
   *
   * @returns Tema preferido por el sistema.
   */
  private getSystemTheme(): Theme {
    return this.mediaQuery?.matches ? 'dark' : 'light';
  }

  /**
   * Escucha los cambios de preferencia del sistema.
   *
   * Solo actualiza el tema automáticamente cuando el usuario
   * no ha guardado una preferencia manual.
   */
  private registerSystemThemeListener(): void {
    if (!this.mediaQuery) {
      return;
    }

    const listener = (event: MediaQueryListEvent): void => {
      if (this.getStoredTheme() !== null) {
        return;
      }

      this.applyTheme(
        event.matches ? 'dark' : 'light',
        false
      );
    };

    this.mediaQuery.addEventListener('change', listener);

    this.destroyRef.onDestroy(() => {
      this.mediaQuery?.removeEventListener('change', listener);
    });
  }
}
