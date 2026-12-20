
import { Component, computed, input, output, signal } from '@angular/core';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';

import { firstValueFrom, isObservable } from 'rxjs';

import { DragDropItem } from './models/drag-drop-item.model';
import { DragDropSelectorConfig } from './models/drag-drop-selector-config.model';
import { DragDropSelectorState } from './models/drag-drop-selector-state.model';
import { DragDropSelectionChange } from './models/drag-drop-selection-change.model';
import { DragDropTransfer } from './models/drag-drop-transfer.model';
import { DragDropValidationRejected } from './models/drag-drop-validation-rejected.model';
import { DragDropValidationContext } from './models/drag-drop-validation-context.model';
import { DragDropValidationResult } from './models/drag-drop-validation-result.model';

import { DragDropValidationStrategy } from './types/drag-drop-validation-strategy.type';
import {
  DRAG_DROP_OPERATION,
  DragDropOperation,
} from './types/drag-drop-operation.type';

import { SpinnerComponent } from '@shared/components/spinner/spinner.component';

/**
 * Selector genérico de elementos mediante Drag & Drop.
 *
 * Permite visualizar, seleccionar y transferir elementos entre
 * dos listas, delegando las validaciones en una estrategia externa.
 *
 * Admite transferencias mediante arrastre y mediante acciones
 * directas de añadir y quitar elementos.
 *
 * @since 1.0.0
 */
@Component({
  selector: 'shared-drag-drop-selector',
  standalone: true,
  imports: [DragDropModule, SpinnerComponent],
  templateUrl: './drag-drop-selector.component.html',
  styleUrl: './drag-drop-selector.component.css',
})
export class DragDropSelectorComponent<T extends DragDropItem> {

  /** Elementos disponibles para seleccionar. */
  readonly availableItems = input.required<readonly T[]>();

  /** Elementos actualmente seleccionados. */
  readonly selectedItems = input.required<readonly T[]>();

  /** Configuración visual y funcional del selector. */
  readonly config = input.required<DragDropSelectorConfig>();

  /** Estrategia externa de validación de operaciones. */
  readonly validationStrategy =
    input<DragDropValidationStrategy<T> | null>(null);

  /** Indica si las validaciones están habilitadas. */
  readonly validationEnabled = input(true);

  /** Indica si el selector está deshabilitado. */
  readonly disabled = input(false);

  /** Notifica los cambios de selección. */
  readonly selectionChange = output<DragDropSelectionChange<T>>();

  /** Notifica las transferencias completadas. */
  readonly itemsChange = output<DragDropTransfer<T>>();

  /** Notifica las operaciones rechazadas. */
  readonly validationRejected = output<DragDropValidationRejected<T>>();

  /** Identificadores seleccionados visualmente. */
  readonly selectedItemIds = signal<readonly (string | number)[]>([]);

  /**
   * Indica si existe una operación en curso.
   *
   * Bloquea nuevas transferencias, reordenaciones y limpiezas,
   * independientemente de que la validación esté habilitada.
   */
  readonly processing = signal(false);

  /** Indica si existe una validación en curso. */
  readonly validating = signal(false);

  /** Estado actual del selector. */
  readonly state = computed<DragDropSelectorState<T>>(() => ({
    availableItems: this.availableItems(),
    selectedItems: this.selectedItems(),
    selectedItemIds: this.selectedItemIds(),
    validating: this.validating(),
    disabled: this.disabled(),
  }));

  /** Indica si existe algún elemento disponible. */
  readonly hasAvailableItems = computed(
    () => this.availableItems().length > 0,
  );

  /** Indica si existe algún elemento seleccionado. */
  readonly hasSelectedItems = computed(
    () => this.selectedItems().length > 0,
  );

  /**
   * Procesa una operación de arrastre entre las listas del selector.
   *
   * Si el elemento se mueve entre listas, ejecuta una transferencia.
   * Si permanece en la misma lista, gestiona su reordenación.
   *
   * @param event Evento de arrastre generado por Angular CDK.
   * @since 1.0.0
   */
  async onDrop(
    event: CdkDragDrop<readonly T[], readonly T[], T>,
  ): Promise<void> {
    if (this.disabled() || this.processing()) {
      return;
    }

    const source = event.previousContainer.id;
    const target = event.container.id;

    if (!this.isListId(source) || !this.isListId(target)) {
      return;
    }

    if (source === target) {
      await this.handleReorder(
        event,
        source,
        [...this.availableItems()],
        [...this.selectedItems()],
      );

      return;
    }

    await this.transferItem(
      event.item.data,
      source,
      target,
      event.currentIndex,
    );
  }

  /**
   * Añade un elemento disponible a la lista de seleccionados.
   *
   * @param item Elemento que se desea seleccionar.
   * @since 1.0.0
   */
  protected addItem(item: T): void {
    void this.transferItem(item, 'available', 'selected');
  }

  /**
   * Quita un elemento de la lista de seleccionados.
   *
   * @param item Elemento que se desea quitar.
   * @since 1.0.0
   */
  protected removeItem(item: T): void {
    void this.transferItem(item, 'selected', 'available');
  }

  /**
   * Selecciona todos los elementos disponibles.
   *
   * Valida cada elemento antes de incorporarlo a la lista de seleccionados.
   * Las transferencias se procesan secuencialmente para evitar operaciones
   * concurrentes y se emite un único cambio con el resultado final.
   *
   * Si un elemento no supera la validación, se detiene el proceso y
   * se conservan las transferencias que ya se hayan completado.
   *
   * @since 1.0.0
   */
  protected async selectAll(): Promise<void> {
    if (
      this.disabled() ||
      this.processing() ||
      !this.hasAvailableItems()
    ) {
      return;
    }

    const availableItems = [...this.availableItems()];
    const selectedItems = [...this.selectedItems()];

    const operation = DRAG_DROP_OPERATION.ASSIGN;

    this.processing.set(true);

    try {
      for (let index = 0; index < availableItems.length; index++) {
        const item = availableItems[index];

        const context: DragDropValidationContext<T> = {
          item,
          sourceItems: availableItems,
          targetItems: selectedItems,
          source: 'available',
          target: 'selected',
          operation,
        };

        const validation = await this.validateOperation(context);

        if (!validation.valid) {
          this.validationRejected.emit({
            item,
            operation,
            validation,
          });

          break;
        }

        // Transferir el elemento validado.
        availableItems.splice(index, 1);
        selectedItems.push(item);

        // El índice retrocede porque se ha eliminado un elemento.
        index--;
      }

      // Emitir el resultado final de la selección.
      if (selectedItems.length > this.selectedItems().length) {
        this.itemsChange.emit({
          item: selectedItems[selectedItems.length - 1],
          operation,
          position: {
            previousIndex: 0,
            currentIndex: selectedItems.length - 1,
          },
          availableItems,
          selectedItems,
        });
      }
    } finally {
      this.processing.set(false);
    }
  }

  /**
   * Comprueba que un identificador corresponde a una lista válida.
   *
   * @param id Identificador de la lista.
   * @returns true si corresponde a una lista del selector.
   * @since 1.0.0
   */
  private isListId(
    id: string,
  ): id is 'available' | 'selected' {
    return id === 'available' || id === 'selected';
  }

  /**
   * Ejecuta la transferencia de un elemento entre las dos listas.
   *
   * Bloquea el selector durante toda la operación, incluyendo
   * el tiempo de validación cuando esta se encuentra habilitada.
   *
   * @param item Elemento que se desea transferir.
   * @param source Lista de origen.
   * @param target Lista de destino.
   * @param targetIndex Posición de destino opcional.
   * @since 1.0.0
   */
  private async transferItem(
    item: T,
    source: 'available' | 'selected',
    target: 'available' | 'selected',
    targetIndex?: number,
  ): Promise<void> {
    if (
      this.disabled()
      || this.processing()
      || source === target
    ) {
      return;
    }

    const availableItems = [...this.availableItems()];
    const selectedItems = [...this.selectedItems()];

    const sourceItems = source === 'available'
      ? availableItems
      : selectedItems;

    const targetItems = target === 'available'
      ? availableItems
      : selectedItems;

    const sourceIndex = sourceItems.findIndex(
      currentItem => currentItem.id === item.id,
    );

    if (sourceIndex === -1) {
      return;
    }

    const currentItem = sourceItems[sourceIndex];

    const operation: DragDropOperation =
      target === 'selected'
        ? DRAG_DROP_OPERATION.ASSIGN
        : DRAG_DROP_OPERATION.REMOVE;

    this.processing.set(true);

    try {
      const context: DragDropValidationContext<T> = {
        item: currentItem,
        sourceItems,
        targetItems,
        source,
        target,
        operation,
      };

      const result = await this.validateOperation(context);

      if (!result.valid) {
        this.validationRejected.emit({
          item: currentItem,
          operation,
          validation: result,
        });

        return;
      }

      const safeTargetIndex = targetIndex === undefined
        ? targetItems.length
        : Math.max(0, Math.min(targetIndex, targetItems.length));

      transferArrayItem(
        sourceItems,
        targetItems,
        sourceIndex,
        safeTargetIndex,
      );

      this.itemsChange.emit({
        item: currentItem,
        operation,
        position: {
          previousIndex: sourceIndex,
          currentIndex: safeTargetIndex,
        },
        availableItems,
        selectedItems,
      });

    } finally {
      this.processing.set(false);
    }
  }

  /**
   * Valida una operación Drag & Drop mediante la estrategia configurada.
   *
   * Mantiene un tiempo mínimo de visualización del estado de carga
   * para evitar parpadeos del indicador visual.
   *
   * El estado validating representa exclusivamente la validación,
   * no el procesamiento general de la operación.
   *
   * @param context Contexto de la operación que se desea validar.
   * @returns Resultado de la validación.
   * @since 1.0.0
   */
  private async validateOperation(
    context: DragDropValidationContext<T>,
  ): Promise<DragDropValidationResult> {
    if (!this.validationEnabled()) {
      return { valid: true, errors: [] };
    }

    const strategy = this.validationStrategy();

    if (!strategy) {
      return { valid: true, errors: [] };
    }

    this.validating.set(true);

    const minimumDelay = new Promise<void>(
      resolve => setTimeout(resolve, 300),
    );

    try {
      const validationPromise = Promise.resolve()
        .then(() => strategy(context))
        .then(result =>
          isObservable(result)
            ? firstValueFrom(result)
            : result,
        );

      const [validation] = await Promise.all([
        validationPromise,
        minimumDelay,
      ]);

      return validation;

    } catch {
      // Mantiene el tiempo mínimo incluso si la estrategia falla.
      await minimumDelay;

      return {
        valid: false,
        errors: [
          {
            code: 'VALIDATION_ERROR',
            message: 'No se pudo completar la validación de la operación.',
          },
        ],
      };

    } finally {
      this.validating.set(false);
    }
  }

  /**
   * Gestiona la reordenación de elementos dentro de una lista.
   *
   * Bloquea el selector durante toda la operación y valida
   * antes de modificar el orden de los elementos.
   *
   * @param event Evento de arrastre.
   * @param list Lista afectada.
   * @param availableItems Copia de los elementos disponibles.
   * @param selectedItems Copia de los elementos seleccionados.
   * @since 1.0.0
   */
  private async handleReorder(
    event: CdkDragDrop<readonly T[], readonly T[], T>,
    list: 'available' | 'selected',
    availableItems: T[],
    selectedItems: T[],
  ): Promise<void> {
    if (
      this.disabled()
      || this.processing()
      || !this.config().allowReorder
      || event.previousIndex === event.currentIndex
    ) {
      return;
    }

    const items = list === 'selected'
      ? selectedItems
      : availableItems;

    const item = items[event.previousIndex];

    if (!item) {
      return;
    }

    this.processing.set(true);

    try {
      const context: DragDropValidationContext<T> = {
        item,
        sourceItems: items,
        targetItems: items,
        source: list,
        target: list,
        operation: DRAG_DROP_OPERATION.REORDER,
      };

      const result = await this.validateOperation(context);

      if (!result.valid) {
        this.validationRejected.emit({
          item,
          operation: DRAG_DROP_OPERATION.REORDER,
          validation: result,
        });

        return;
      }

      moveItemInArray(
        items,
        event.previousIndex,
        event.currentIndex,
      );

      this.itemsChange.emit({
        item,
        operation: DRAG_DROP_OPERATION.REORDER,
        position: {
          previousIndex: event.previousIndex,
          currentIndex: event.currentIndex,
        },
        availableItems,
        selectedItems,
      });

    } finally {
      this.processing.set(false);
    }
  }

  /**
   * Devuelve todos los elementos seleccionados a la lista de disponibles.
   *
   * La operación se valida antes de emitir el cambio y se comunica
   * mediante una única emisión de itemsChange.
   *
   * @since 1.0.0
   */
  protected async clearSelection(): Promise<void> {
    if (
      this.disabled()
      || this.processing()
      || !this.hasSelectedItems()
    ) {
      return;
    }

    const selectedItems = [...this.selectedItems()];
    const availableItems = [...this.availableItems()];

    const lastItem = selectedItems[selectedItems.length - 1];

    if (!lastItem) {
      return;
    }

    this.processing.set(true);

    try {
      const context: DragDropValidationContext<T> = {
        item: lastItem,
        sourceItems: selectedItems,
        targetItems: availableItems,
        source: 'selected',
        target: 'available',
        operation: DRAG_DROP_OPERATION.REMOVE,
      };

      const validation = await this.validateOperation(context);

      if (!validation.valid) {
        this.validationRejected.emit({
          item: lastItem,
          operation: DRAG_DROP_OPERATION.REMOVE,
          validation,
        });

        return;
      }

      this.itemsChange.emit({
        item: lastItem,
        operation: DRAG_DROP_OPERATION.REMOVE,
        position: {
          previousIndex: 0,
          currentIndex: 0,
        },
        availableItems: [
          ...availableItems,
          ...selectedItems,
        ],
        selectedItems: [],
      });

    } finally {
      this.processing.set(false);
    }
  }
}
