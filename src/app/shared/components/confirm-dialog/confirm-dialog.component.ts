import {
  Component,
  effect,
  inject,
  ViewChild
} from '@angular/core';

import { ModalComponent } from '@shared/components/modal/modal.component';
import { ConfirmDialogService } from '@shared/servicies/confirm-dialog/confirm-dialog.service';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Diálogo global de confirmación.
 *
 * Sincroniza el estado de ConfirmDialogService con ModalComponent.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'shared-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  imports: [ModalComponent, TranslatePipe],
  styleUrl: './confirm-dialog.component.css',
})
export class ConfirmDialogComponent {
  // ============================================================
  // DEPENDENCIES
  // ============================================================

  protected readonly confirmDialogService = inject(ConfirmDialogService);

  // ============================================================
  // VIEW CHILD
  // ============================================================

  @ViewChild('modal')
  private modal!: ModalComponent;

  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor() {
    effect(() => {
      const config = this.confirmDialogService.dialog();

      // El modal todavía no está disponible.
      if (!this.modal) {
        return;
      }

      if (config) {
        this.modal.open();
      } else {
        this.modal.close();
      }
    });
  }

  // ============================================================
  // PUBLIC METHODS
  // ============================================================

  /**
   * Confirma la acción solicitada.
   */
  protected accept(): void {
    this.confirmDialogService.accept();
  }

  /**
   * Cancela la acción solicitada.
   */
  protected cancel(): void {
    this.confirmDialogService.cancel();
  }

  /**
   * Gestiona el cierre externo del modal.
   */
  protected onModalClosed(): void {
    this.confirmDialogService.cancel();
  }
}
