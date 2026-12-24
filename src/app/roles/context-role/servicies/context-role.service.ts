
import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

import { Observable, of, tap } from 'rxjs';

import { ContextRole, ContextRoleBasic } from '../models/context-role.model';
import { ContextRoleForm } from '../models/context-role-edit-response.model';

import {
  STORAGE_CONTEXT_ROLE_BASIC_LIST_KEY,
  STORAGE_CONTEXT_ROLE_FORM_KEY,
  STORAGE_CONTEXT_ROLE_KEY
} from '@shared/contants/storage.data';

import { StorageCacheService } from '@shared/caches/services/storage-cache.service';
import { PageResponse } from '@shared/components/pagination/models/page-response.model';

/**
 * Estructura interna utilizada para almacenar las respuestas paginadas
 * de roles de contexto en una única entrada de caché.
 *
 * <p>Cada propiedad representa una combinación de página y tamaño,
 * por ejemplo: {@code 0_10}, {@code 1_10} o {@code 0_20}.</p>
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
type ContextRolePageCache = Record<
  string,
  PageResponse<ContextRoleBasic>
>;

/**
 * Servicio encargado de gestionar las operaciones HTTP y la caché
 * local de los roles de contexto.
 *
 * <p>Centraliza la recuperación, almacenamiento, actualización e
 * invalidación de los datos relacionados con los roles de contexto.</p>
 *
 * <p>La gestión de la caché se delega en {@link StorageCacheService},
 * evitando el acceso directo a localStorage desde este servicio.</p>
 *
 * <p>El listado básico utiliza paginación en servidor y almacena
 * las respuestas correspondientes a cada combinación de página
 * y tamaño en una única entrada de caché.</p>
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root'
})
export class ContextRoleService {

  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Cliente HTTP utilizado para comunicarse con el backend. */
  private readonly http = inject(HttpClient);

  /** URL base del recurso de roles de contexto. */
  private readonly apiUrl = `${environment.apiUrl}/context-roles`;

  /** Servicio compartido encargado de gestionar la caché local. */
  private readonly storageCacheService = inject(StorageCacheService);


  // ============================================================
  // PUBLIC METHODS
  // ============================================================

  /**
   * Recupera el listado paginado de roles de contexto.
   *
   * <p>Si existe una respuesta válida en caché para la página y el
   * tamaño solicitados, y no se solicita una actualización forzada,
   * devuelve los datos almacenados sin realizar una petición HTTP.</p>
   *
   * <p>Cuando no existe una entrada válida o se solicita una
   * actualización forzada, consulta el backend y almacena la respuesta.</p>
   *
   * @param forceRefresh indica si debe ignorarse la caché local.
   * @param page índice de la página solicitada (base cero).
   * @param size número de elementos solicitados por página.
   * @returns observable con la respuesta paginada de roles de contexto.
   * @since 1.0.0
   */
  public findAllContextRoleBasic(
    forceRefresh: boolean = false,
    page: number = 0,
    size: number = 10
  ): Observable<PageResponse<ContextRoleBasic>> {

    if (!forceRefresh) {
      const cachedRoles = this.getContextRoleListFromCacheByKey(
        page,
        size
      );

      if (cachedRoles !== null) {
        return of(cachedRoles);
      }
    }

    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http
      .get<PageResponse<ContextRoleBasic>>(
        this.apiUrl,
        { params }
      )
      .pipe(
        tap(response =>
          this.saveContextRoleBasicListAtCache(
            response,
            page,
            size
          )
        )
      );
  }


  /**
   * Recupera un rol de contexto mediante su identificador.
   *
   * <p>Utiliza la caché local cuando está disponible y no se solicita
   * una actualización forzada.</p>
   *
   * @param id identificador del rol de contexto.
   * @param forceRefresh indica si debe ignorarse la caché.
   * @returns observable con el rol de contexto recuperado.
   * @since 1.0.0
   */
  public findById(
    id: number,
    forceRefresh: boolean = false
  ): Observable<ContextRole> {

    const cachedContextRole = this.getContextRoleFromCacheByKey(id);

    if (cachedContextRole !== null && !forceRefresh) {
      console.debug('[ContextRole] Devolviendo datos de caché');

      return of(cachedContextRole);
    }

    const url = `${this.apiUrl}/${id}`;

    console.debug('[ContextRole] Ejecutando petición HTTP:', url);

    return this.http.get<ContextRole>(url).pipe(
      tap(result => {
        console.debug('[ContextRole] Respuesta recibida:', result);

        this.saveContextRoleAtCache(result);
      })
    );
  }


  /**
   * Recupera los datos de un rol de contexto para su edición.
   *
   * <p>Utiliza la caché local cuando está disponible y no se solicita
   * una actualización forzada.</p>
   *
   * @param id identificador del rol de contexto.
   * @param forceRefresh indica si debe ignorarse la caché.
   * @returns observable con los datos del formulario de edición.
   * @since 1.0.0
   */
  public editById(
    id: number,
    forceRefresh: boolean = false
  ): Observable<ContextRoleForm> {

    const cachedContextRoleForm =
      this.getContextRoleFormFromCacheByKey(id);

    if (cachedContextRoleForm !== null && !forceRefresh) {
      console.debug('[ContextRole] Devolviendo datos de caché');

      return of(cachedContextRoleForm);
    }

    const url = `${this.apiUrl}/edit/${id}`;

    console.debug('[ContextRole] Ejecutando petición HTTP:', url);

    return this.http.get<ContextRoleForm>(url).pipe(
      tap(result => {
        console.debug('[ContextRole] Respuesta recibida:', result);

        this.saveContextRoleFormAtCache(result);
      })
    );
  }


  /**
   * Elimina un rol de contexto mediante su identificador.
   *
   * <p>Tras completar la operación correctamente, invalida las
   * entradas de caché relacionadas con el rol de contexto.</p>
   *
   * @param id identificador del rol de contexto.
   * @returns observable que indica la finalización de la operación.
   * @since 1.0.0
   */
  public delete(id: number): Observable<void> {

    const url = `${this.apiUrl}/${id}`;

    console.debug('[ContextRole] Ejecutando petición HTTP DELETE:', url);

    return this.http.delete<void>(url).pipe(
      tap(() => {
        console.debug('[ContextRole] Rol de contexto eliminado:', id);

        this.updateContextRoleCacheAfterDelete(id);
      })
    );
  }


  /**
   * Crea o actualiza un rol de contexto.
   *
   * <p>Si el identificador está informado, realiza una petición PUT.
   * En caso contrario, realiza una petición POST.</p>
   *
   * @param formData datos del formulario del rol de contexto.
   * @returns observable con el rol de contexto creado o actualizado.
   * @author Andrés Ruiz Peñuela
   * @since 1.0.0
   */
  public updatedAndCreated(
    formData: ContextRoleForm
  ): Observable<ContextRole> {

    const { id, ...body } = formData;

    // ----------------------------------------------------------
    // UPDATE
    // ----------------------------------------------------------

    if (id != null) {
      const url = `${this.apiUrl}/${id}`;

      console.debug('[ContextRole] Ejecutando petición HTTP PUT:', url);

      return this.http.put<ContextRole>(url, body).pipe(
        tap(result => {
          console.debug('[ContextRole] Rol de contexto actualizado:', result);

          // Actualizar la caché individual del rol de contexto.
          this.saveContextRoleAtCache(result);

          // Invalidar la caché del formulario de edición.
          this.storageCacheService.invalidateCacheByKey(
            `${STORAGE_CONTEXT_ROLE_FORM_KEY}_${id}`
          );

          // Invalidar el listado básico.
          this.storageCacheService.invalidateCacheByKey(
            STORAGE_CONTEXT_ROLE_BASIC_LIST_KEY
          );
        })
      );
    }

    // ----------------------------------------------------------
    // CREATE
    // ----------------------------------------------------------

    console.debug('[ContextRole] Ejecutando petición HTTP POST:', this.apiUrl);

    return this.http.post<ContextRole>(this.apiUrl, body).pipe(
      tap(result => {
        console.debug('[ContextRole] Rol de contexto creado:', result);

        // Invalidar el listado básico.
        this.storageCacheService.invalidateCacheByKey(
          STORAGE_CONTEXT_ROLE_BASIC_LIST_KEY
        );
      })
    );
  }


  // ============================================================
  // CACHE READ METHODS
  // ============================================================

  /**
   * Recupera una página del listado básico de roles de contexto
   * desde la caché.
   *
   * @param page índice de la página solicitada.
   * @param size número de elementos por página.
   * @returns respuesta paginada almacenada o null si no existe.
   * @since 1.0.0
   */
  private getContextRoleListFromCacheByKey(
    page: number,
    size: number
  ): PageResponse<ContextRoleBasic> | null {

    const cache = this.storageCacheService.readCache<
      ContextRolePageCache
    >(STORAGE_CONTEXT_ROLE_BASIC_LIST_KEY);

    if (cache?.data == null) {
      return null;
    }

    const pageKey = this.getContextRolePageCacheKey(page, size);

    return cache.data[pageKey] ?? null;
  }


  /**
   * Recupera el detalle de un rol de contexto desde la caché.
   *
   * @param id identificador del rol de contexto.
   * @returns detalle almacenado o null si no existe o ha caducado.
   * @since 1.0.0
   */
  private getContextRoleFromCacheByKey(
    id: number
  ): ContextRole | null {

    if (!Number.isInteger(id) || id <= 0) {
      return null;
    }

    const key = `${STORAGE_CONTEXT_ROLE_KEY}_${id}`;

    const cache = this.storageCacheService.readCache<ContextRole>(key);

    return cache?.data ?? null;
  }


  /**
   * Recupera del almacenamiento local los datos del formulario
   * de un rol de contexto.
   *
   * @param id identificador del rol de contexto.
   * @returns datos almacenados en caché o null si no existen.
   * @since 1.0.0
   */
  private getContextRoleFormFromCacheByKey(
    id: number
  ): ContextRoleForm | null {

    if (!Number.isInteger(id) || id <= 0) {
      return null;
    }

    const key = `${STORAGE_CONTEXT_ROLE_FORM_KEY}_${id}`;

    const cache =
      this.storageCacheService.readCache<ContextRoleForm>(key);

    return cache?.data ?? null;
  }


  // ============================================================
  // CACHE SAVE METHODS
  // ============================================================

  /**
   * Guarda una respuesta paginada de roles de contexto en la caché.
   *
   * <p>Conserva las páginas previamente almacenadas y sustituye
   * únicamente la correspondiente a la página y tamaño recibidos.</p>
   *
   * @param response respuesta paginada que se desea almacenar.
   * @param page índice de la página almacenada.
   * @param size número de elementos por página.
   * @since 1.0.0
   */
  private saveContextRoleBasicListAtCache(
    response: PageResponse<ContextRoleBasic>,
    page: number,
    size: number
  ): void {

    const cache = this.storageCacheService.readCache<
      ContextRolePageCache
    >(STORAGE_CONTEXT_ROLE_BASIC_LIST_KEY);

    const currentCache: ContextRolePageCache = cache?.data ?? {};

    const pageKey = this.getContextRolePageCacheKey(page, size);

    const updatedCache: ContextRolePageCache = {
      ...currentCache,
      [pageKey]: response
    };

    this.storageCacheService.saveCache(
      STORAGE_CONTEXT_ROLE_BASIC_LIST_KEY,
      updatedCache
    );
  }


  /**
   * Guarda el detalle de un rol de contexto en su caché individual.
   *
   * @param contextRole detalle del rol de contexto.
   * @since 1.0.0
   */
  private saveContextRoleAtCache(
    contextRole: ContextRole
  ): void {

    const key = `${STORAGE_CONTEXT_ROLE_KEY}_${contextRole.id}`;

    this.storageCacheService.saveCache(key, contextRole);
  }


  /**
   * Guarda los datos de un formulario de rol de contexto
   * en su caché individual.
   *
   * <p>Los formularios sin identificador corresponden a operaciones
   * de creación y no se almacenan en la caché de edición.</p>
   *
   * @param contextRoleForm datos del formulario de edición.
   * @since 1.0.0
   */
  private saveContextRoleFormAtCache(
    contextRoleForm: ContextRoleForm
  ): void {

    if (contextRoleForm.id == null) {
      return;
    }

    const key = `${STORAGE_CONTEXT_ROLE_FORM_KEY}_${contextRoleForm.id}`;

    this.storageCacheService.saveCache(key, contextRoleForm);
  }


  // ============================================================
  // CACHE UPDATE METHODS
  // ============================================================

  /**
   * Invalida las cachés relacionadas con un rol de contexto eliminado.
   *
   * <p>Se elimina la entrada completa del listado paginado porque
   * la eliminación puede modificar el número total de elementos,
   * el número de páginas y la distribución de los registros.</p>
   *
   * <p>También se invalidan las entradas individuales de detalle
   * y formulario asociadas al identificador recibido.</p>
   *
   * @param id identificador del rol de contexto eliminado.
   * @since 1.0.0
   */
  private updateContextRoleCacheAfterDelete(id: number): void {

    // Invalidar todas las páginas almacenadas.
    this.storageCacheService.invalidateCacheByKey(
      STORAGE_CONTEXT_ROLE_BASIC_LIST_KEY
    );

    // Invalidar el detalle del rol de contexto.
    this.storageCacheService.invalidateCacheByKey(
      `${STORAGE_CONTEXT_ROLE_KEY}_${id}`
    );

    // Invalidar el formulario del rol de contexto.
    this.storageCacheService.invalidateCacheByKey(
      `${STORAGE_CONTEXT_ROLE_FORM_KEY}_${id}`
    );
  }


  // ============================================================
  // PRIVATE UTILITIES
  // ============================================================

  /**
   * Genera la clave que identifica una respuesta paginada
   * dentro de la caché del listado.
   *
   * @param page índice de la página.
   * @param size número de elementos por página.
   * @returns clave única de la combinación de página y tamaño.
   * @since 1.0.0
   */
  private getContextRolePageCacheKey(
    page: number,
    size: number
  ): string {
    return `${page}_${size}`;
  }

}
