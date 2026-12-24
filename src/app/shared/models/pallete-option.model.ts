import { Palette } from '@core/components/app-header/types/palette';

/**
 * Define la información visual de una paleta.
 */
export interface PaletteOption {
  readonly value: Palette;
  readonly label: string;
  readonly previewColor: string;
}
