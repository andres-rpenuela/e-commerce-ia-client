/**
 * Define los estados posibles de una operación del selector.
 *
 * @since 1.0.0
 */
export enum DRAG_DROP_sELECTOR_STATUS {
  IDLE = 'IDLE',
  VALIDATING = 'VALIDATING',
  SUCCESS =  'SUCCESS',
  REJECTD =  'REJECTED',
  ERROR = 'ERROR'
}

export type DragDropSelectorStatus = typeof DRAG_DROP_sELECTOR_STATUS[keyof typeof DRAG_DROP_sELECTOR_STATUS];
