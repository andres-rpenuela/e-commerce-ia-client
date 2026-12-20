/**
 * Define las operaciones disponibles en el selector Drag & Drop.
 *
 * @since 1.0.0
 */
export enum DRAG_DROP_OPERATION {
  ASSIGN = 'ASSIGN',
  REMOVE = 'REMOVE',
  REORDER = 'REORDER'
};

export type DragDropOperation = typeof DRAG_DROP_OPERATION[keyof typeof DRAG_DROP_OPERATION];
