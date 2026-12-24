import { Injectable, signal, WritableSignal } from '@angular/core';
import { PageHeader, PageHeaderAction } from '@core/components/app-header/models/page-header.model';
import { Observable, Subject } from 'rxjs';

/**
 * Gestiona la información dinámica de la cabecera de cada página.
 *
 * Permite que las páginas actualicen el título, subtítulo, número
 * de elementos y estado de carga que muestra la cabecera compartida.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root'
})
export class PageHeaderService {
  private readonly actionSubject = new Subject<PageHeaderAction>();
  readonly actionTriggered$: Observable<PageHeaderAction> = this.actionSubject.asObservable();
  /**
   * Estado interno de la cabecera.
   */
  private readonly _header : WritableSignal<PageHeader> = signal<PageHeader>({
    title: '',
    subtitle: '',
    totalItems: 0,
    loading: false
  });

  /**
   * Estado público de solo lectura.
   */
  readonly header = this._header.asReadonly();

  /**
   * Actualiza la información de la cabecera.
   */
  setHeader(header: Partial<PageHeader>): void {
    this._header.update(current => ({
      ...current,
      ...header
    }));
  }

  /**
   * Actualiza el estado de carga.
   */
  setLoading(loading: boolean): void {
    this._header.update(current => ({
      ...current,
      loading
    }));
  }

  /**
   * Actualiza el número total de elementos.
   */
  setTotalItems(totalItems: number): void {
    this._header.update(current => ({
      ...current,
      totalItems
    }));
  }

  /**
   * Restablece la información de la cabecera.
   */
  clear(): void {
    this._header.set({
      title: '',
      subtitle: '',
      totalItems: 0,
      loading: false
    });
  }

  triggerAction(action: PageHeaderAction): void {
    this.actionSubject.next(action);
  }
}
