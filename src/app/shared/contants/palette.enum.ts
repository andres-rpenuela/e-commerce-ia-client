import { PaletteOption } from '@shared/models/pallete-option.model';
/**
 * Paletas disponibles en la aplicación.
 *
 * previewColor representa el color principal de cada paleta
 * y se utiliza como indicador visual en el selector.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
export const palettes: readonly PaletteOption[] = [
  {
    value: 'blue',
    label: 'select.palette.blue',
    previewColor: '#0027cc'
  },
  {
    value: 'indigo',
    label: 'select.palette.indigo',
    previewColor: '#4338ca'
  },
  {
    value: 'violet',
    label: 'select.palette.violet',
    previewColor: '#6d28d9'
  },
  {
    value: 'emerald',
    label: 'select.palette.emerald',
    previewColor: '#047857'
  },
  {
    value: 'amber',
    label: 'select.palette.amber',
    previewColor: '#92400e'
  },
  {
    value: 'rose',
    label: 'select.palette.rose',
    previewColor: '#be185d'
  }
];
