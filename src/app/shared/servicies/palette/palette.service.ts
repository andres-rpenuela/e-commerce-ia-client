
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, linkedSignal, signal, WritableSignal } from '@angular/core';
import { PLATFORM_ID } from '@angular/core';
import { Palette } from '@core/components/app-header/types/palette';
import { environment } from '../../../../environments/environment';
import { availablePalettes } from '@shared/contants/palette.data';
import { palettes } from '@shared/contants/palette.enum';

/**
 * Gestiona la paleta de colores global de la aplicación.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root'
})
export class PaletteService {

  private readonly STORAGE_KEY = 'app-palette';

  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);


  /** Paleta predeterminada definida en environment. */
  private readonly defaultPalette: WritableSignal<Palette> = linkedSignal(
    () => this.getValidPalette(environment.palette.default) ?? 'indigo'
  );
  /** Paleta configurada mediante variable de entorno. */
  private readonly appPalette: Palette | null =
    this.getValidPalette(environment.palette.appPalette);

  /** Estado interno de la paleta seleccionada. */
  private readonly _palette = signal<Palette>(
    this.defaultPalette()
  );

  /** Paleta actual de la aplicación. */
  readonly palette = this._palette.asReadonly();

  /** Indica si se utiliza la paleta predeterminada. */
  readonly isDefaultPalette = computed(
    () => this.palette() === this.defaultPalette()
  );

  /** Opciones disponibles para el selector. */
  readonly palettes = palettes;

  /** Identificadores disponibles para validaciones. */
  private readonly availablePalettes = availablePalettes;

  constructor() {
    this.initializePalette();
  }

  /**
   * Inicializa la paleta de la aplicación.
   *
   * Prioridad:
   * 1. Preferencia guardada en localStorage.
   * 2. Paleta configurada mediante environment.
   * 3. Paleta predeterminada.
   */
  private initializePalette(): void {
    const initialPalette =
      this.getStoredPalette() ??
      this.appPalette ??
      this.defaultPalette();

    this.applyPalette(initialPalette);
  }

  /**
   * Cambia la paleta de la aplicación.
   *
   * @param palette Nueva paleta.
   */
  setPalette(palette: Palette): void {
    const validPalette = this.getValidPalette(palette);

    if (!validPalette) {
      return;
    }

    this.applyPalette(validPalette);
    this.persistPalette(validPalette);
  }

  /**
   * Restaura la paleta configurada para la aplicación.
   *
   * Si existe una paleta de entorno, se utiliza.
   * En caso contrario, se utiliza la predeterminada.
   */
  resetPalette(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch {
      // La aplicación continúa sin persistencia.
    }

    this.applyPalette(
      this.appPalette ??  this.defaultPalette()
    );
  }

  /**
   * Aplica la paleta al documento.
   *
   * @param palette Paleta que se desea aplicar.
   */
  private applyPalette(palette: Palette): void {
    this._palette.set(palette);

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.document.documentElement.setAttribute(
      'data-palette',
      palette
    );
  }

  /**
   * Recupera la paleta guardada por el usuario.
   */
  private getStoredPalette(): Palette | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    try {
      return this.getValidPalette(
        localStorage.getItem(this.STORAGE_KEY)
      );
    } catch {
      return null;
    }
  }

  /**
   * Persiste la paleta seleccionada.
   *
   * @param palette Paleta seleccionada.
   */
  private persistPalette(palette: Palette): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, palette);
    } catch {
      // La aplicación continúa sin persistencia.
    }
  }

  /**
   * Comprueba que una paleta pertenece a las disponibles.
   *
   * @param value Valor que se desea validar.
   */
  private getValidPalette(value: unknown): Palette | null {
    return this.availablePalettes?.find(
      palette => palette === value
    ) ?? null;
  }
}
