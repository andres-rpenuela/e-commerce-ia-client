import { Palette } from '@core/components/app-header/types/palette';
import { palettes } from '@shared/contants/palette.enum';

/**
 * Identificadores de las paletas disponibles.
 */
export const availablePalettes: readonly Palette[] =
  palettes.map(({ value }) => value);
