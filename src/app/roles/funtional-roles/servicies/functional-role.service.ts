import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

import { EMPTY, expand, Observable, of, reduce, tap } from 'rxjs';

import { FunctionalRole, FunctionalRoleBasic } from '../models/functional-role.model';

import {
  STORAGE_FUNCTIONAL_ROLE_BASIC_LIST_KEY,
  STORAGE_FUNCTIONAL_ROLE_FORM_KEY,
  STORAGE_FUNCTIONAL_ROLE_KEY
} from '@shared/contants/storage.data';

import { StorageCacheService } from '@shared/caches/services/storage-cache.service';
import { PageResponse } from '@shared/components/pagination/models/page-response.model';
import { FunctionalRoleForm } from '../models/functional-role-edit-response.model';


/**
 * Estructura interna utilizada para almacenar las respuestas paginadas
 * de roles funcionales en una única entrada de caché.
 *
 * <p>Cada propiedad representa una combinación de página y tamaño,
 * por ejemplo: {@code 0_10}, {@code 1_10} o {@code 0_20}.</p>
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
type FunctionalRolePageCache = Record<
  string,
  PageResponse<FunctionalRoleBasic>
>;


/**
 * Servicio encargado de gestionar las operaciones HTTP y la caché
 * local de los roles funcionales.
 *
 * <p>Centraliza la recuperación, almacenamiento, actualización e
 * invalidación de los datos relacionados con los roles funcionales.</p>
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
export class FunctionalRoleService {

  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Cliente HTTP utilizado para comunicarse con el backend. */
  private readonly http = inject(HttpClient);

  /** URL base del recurso de roles funcionales. */
  private readonly apiUrl = `${environment.apiUrl}/functional-roles`;

  /** Servicio compartido encargado de gestionar la caché local. */
  private readonly storageCacheService = inject(StorageCacheService);


  // ============================================================
  // PUBLIC METHODS
  // ============================================================

  /**
   * Recupera una página de roles funcionales básicos.
   *
   * Utiliza la caché cuando está disponible y no se fuerza
   * la actualización de los datos.
   *
   * @param forceRefresh Indica si se debe ignorar la caché.
   * @param page Índice de la página (base cero).
   * @param size Número máximo de elementos por página.
   * @returns Respuesta paginada de roles funcionales básicos.
   *
   * @since 1.0.0
   */
  public findFunctionalRoleBasicPage(
    forceRefresh: boolean = false,
    page: number = 0,
    size: number = 10
  ): Observable<PageResponse<FunctionalRoleBasic>> {

    // Recuperar la respuesta almacenada para la página solicitada.
    if (!forceRefresh) {
      const cachedRoles = this.getFunctionalRoleListFromCacheByKey(
        page,
        size
      );

      if (cachedRoles !== null) {
        return of(cachedRoles);
      }
    }

    // Construir los parámetros de paginación.
    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    // Consultar el backend y almacenar la respuesta recibida.
    return this.http
      .get<PageResponse<FunctionalRoleBasic>>(
        this.apiUrl,
        { params }
      )
      .pipe(
        tap(response =>
          this.saveFunctionalRoleBasicListAtCache(
            response,
            page,
            size
          )
        )
      );
  }

  /**
   * Recupera todos los roles funcionales básicos.
   *
   * Recorre automáticamente las páginas disponibles y combina
   * sus elementos en una única colección.
   *
   * @param forceRefresh Indica si se debe ignorar la caché.
   * @param size Número máximo de elementos por página.
   * @returns Colección completa de roles funcionales básicos.
   *
   * @since 1.0.0
   */
  public findAllFunctionalRoleBasic(
    forceRefresh: boolean = false,
    size: number = 100
  ): Observable<FunctionalRoleBasic[]> {

    return this.findFunctionalRoleBasicPage(
      forceRefresh,
      0,
      size
    ).pipe(
      expand(response =>
        response.hasNext
          ? this.findFunctionalRoleBasicPage(
            forceRefresh,
            response.page + 1,
            size
          )
          : EMPTY
      ),
      reduce(
        (roles, response) => [
          ...roles,
          ...response.content
        ],
        [] as FunctionalRoleBasic[]
      )
    );
  }

  findById(
    id: number,
    forceRefresh: boolean = false
  )  {

    const cacheFunctionalRole = this.getFunctionalRoleFromCacheByKey(id);

    if (cacheFunctionalRole !== null && !forceRefresh) {
      console.debug('[FunctionalRole] Devolviendo datos de caché');

      return of(cacheFunctionalRole);
    }
    const url = `${this.apiUrl}/${id}`;
    console.debug('[FunctionalRole] Ejecutando petición HTTP:', url);
    return this.http.get<FunctionalRole>(url).pipe(
      tap(result => {
        console.debug('[FunctionalRole] Respuesta recibida:', result);

        this.saveFunctionalRoleAtCache(result);
      })
    );

  }

  /**
   * Recupera los datos de un rol funcional para su edición.
   *
   * Utiliza la caché local cuando está disponible y no se solicita
   * una actualización forzada.
   *
   * @param id identificador del rol funcional.
   * @param forceRefresh indica si debe ignorarse la caché.
   * @return observable con los datos del formulario de edición.
   */
  editById(
    id: number,
    forceRefresh: boolean
  ): Observable<FunctionalRoleForm> {

    const cacheFunctionalRoleForm = this.getFunctionalRoleFormFromCacheByKey(id);

    if (cacheFunctionalRoleForm !== null && !forceRefresh) {
      console.debug('[FunctionalRole] Devolviendo datos de caché');

      return of(cacheFunctionalRoleForm);
    }

    const url = `${this.apiUrl}/edit/${id}`;

    console.debug('[FunctionalRole] Ejecutando petición HTTP:', url);

    return this.http.get<FunctionalRoleForm>(url).pipe(
      tap(result => {
        console.debug('[FunctionalRole] Respuesta recibida:', result);

        this.saveFunctionalRoleFormAtCache(result);
      })
    );
  }

  /**
   * Elimina un rol funcional mediante su identificador.
   *
   * Tras completar la operación correctamente, actualiza la caché
   * local para eliminar los datos asociados al rol funcional.
   *
   * @param id identificador del rol funcional.
   * @return observable que indica la finalización de la operación.
   */
  delete(id: number): Observable<void> {

    const url = `${this.apiUrl}/${id}`;

    console.debug('[FunctionalRole] Ejecutando petición HTTP DELETE:', url);

    return this.http.delete<void>(url).pipe(
      tap(() => {
        console.debug('[FunctionalRole] Rol funcional eliminado:', id);

        this.updateFunctionalRoleCacheAfterDelete(id);
      })
    );
  }


  /**
   * Crea o actualiza un rol funcional.
   *
   * Si el identificador está informado, realiza una petición PUT.
   * En caso contrario, realiza una petición POST.
   *
   * @param formData Datos del formulario del rol funcional.
   * @returns Observable con el rol funcional creado o actualizado.
   *
   * @author Andrés Ruiz Peñuela
   * @since 1.0.0
   */
  public updatedAndCreated(
    formData: FunctionalRoleForm
  ): Observable<FunctionalRole> {

    const { id, ...body } = formData;

    // ----------------------------------------------------------
    // UPDATE
    // ----------------------------------------------------------

    if (id != null) {
      const url = `${this.apiUrl}/${id}`;

      console.debug('[FunctionalRole] Ejecutando petición HTTP PUT:', url);

      return this.http.put<FunctionalRole>(url, body).pipe(
        tap(result => {
          console.debug('[FunctionalRole] Rol funcional actualizado:', result);

          // Actualizar la caché individual del rol funcional.
          this.saveFunctionalRoleAtCache(result);

          // Invalidar la caché del formulario de edición.
          this.storageCacheService.invalidateCacheByKey(
            `${STORAGE_FUNCTIONAL_ROLE_FORM_KEY}_${id}`
          );

          // Invalidar el listado básico.
          this.storageCacheService.invalidateCacheByKey(
            STORAGE_FUNCTIONAL_ROLE_BASIC_LIST_KEY
          );
        })
      );
    }

    // ----------------------------------------------------------
    // CREATE
    // ----------------------------------------------------------

    const url = this.apiUrl;

    console.debug('[FunctionalRole] Ejecutando petición HTTP POST:', url);

    return this.http.post<FunctionalRole>(url, body).pipe(
      tap(result => {
        console.debug('[FunctionalRole] Rol funcional creado:', result);

        // Invalidar el listado básico.
        this.storageCacheService.invalidateCacheByKey(
          STORAGE_FUNCTIONAL_ROLE_BASIC_LIST_KEY
        );
      })
    );
  }

  // ============================================================
  // CACHE READ METHODS
  // ============================================================

  /**
   * Recupera una página del listado básico de roles funcionales
   * desde la caché.
   *
   * <p>La entrada almacenada contiene las distintas respuestas
   * paginadas, identificadas por su índice de página y tamaño.</p>
   *
   * @param page índice de la página solicitada.
   * @param size número de elementos por página.
   * @returns respuesta paginada almacenada o null si no existe.
   * @since 1.0.0
   */
  private getFunctionalRoleListFromCacheByKey(
    page: number,
    size: number
  ): PageResponse<FunctionalRoleBasic> | null {

    const cache = this.storageCacheService.readCache<
      FunctionalRolePageCache
    >(STORAGE_FUNCTIONAL_ROLE_BASIC_LIST_KEY);

    if (cache?.data == null) {
      return null;
    }

    const pageKey = this.getFunctionalRolePageCacheKey(page, size);

    return cache.data[pageKey] ?? null;
  }


  /**
   * Recupera el detalle de un rol funcional desde la caché.
   *
   * @param id identificador del rol funcional.
   * @returns detalle almacenado o null si no existe o ha caducado.
   * @since 1.0.0
   */
  private getFunctionalRoleFromCacheByKey(
    id: number
  ): FunctionalRole | null {
    if(!id){
      return null;
    }

    const key = `${STORAGE_FUNCTIONAL_ROLE_KEY}_${id}`;

    const cache = this.storageCacheService.readCache<FunctionalRole>(key);

    return cache?.data ?? null;
  }

  /**
   * Recupera del almacenamiento local los datos del formulario de un rol funcional.
   *
   * @param id Identificador del rol funcional.
   * @returns Los datos almacenados en caché o null si no existen.
   * @since 1.0.0
   */
  private getFunctionalRoleFormFromCacheByKey(
    id: number,
  ): FunctionalRoleForm | null {
    if (!Number.isInteger(id) || id <= 0) {
      return null;
    }

    const key = `${STORAGE_FUNCTIONAL_ROLE_FORM_KEY}_${id}`;

    const cache =
      this.storageCacheService.readCache<FunctionalRoleForm>(key);

    return cache?.data ?? null;
  }


  // ============================================================
  // CACHE SAVE METHODS
  // ============================================================

  /**
   * Guarda una respuesta paginada de roles funcionales en la caché.
   *
   * <p>Si ya existen otras páginas almacenadas, conserva sus respuestas
   * y añade o sustituye únicamente la correspondiente a la página
   * y tamaño recibidos.</p>
   *
   * @param response respuesta paginada que se desea almacenar.
   * @param page índice de la página almacenada.
   * @param size número de elementos por página.
   * @since 1.0.0
   */
  private saveFunctionalRoleBasicListAtCache(
    response: PageResponse<FunctionalRoleBasic>,
    page: number,
    size: number
  ): void {

    const cache = this.storageCacheService.readCache<
      FunctionalRolePageCache
    >(STORAGE_FUNCTIONAL_ROLE_BASIC_LIST_KEY);

    const currentCache: FunctionalRolePageCache = cache?.data ?? {};

    const pageKey = this.getFunctionalRolePageCacheKey(page, size);

    const updatedCache: FunctionalRolePageCache = {
      ...currentCache,
      [pageKey]: response
    };

    this.storageCacheService.saveCache(
      STORAGE_FUNCTIONAL_ROLE_BASIC_LIST_KEY,
      updatedCache
    );
  }


  /**
   * Guarda el detalle de un rol funcional en su caché individual.
   *
   * @param functionalRole detalle del rol funcional.
   * @since 1.0.0
   */
  private saveFunctionalRoleAtCache(
    functionalRole: FunctionalRole
  ): void {

    const key = `${STORAGE_FUNCTIONAL_ROLE_KEY}_${functionalRole.id}`;

    this.storageCacheService.saveCache(key, functionalRole);
  }


  /**
   * Guarda los datos de un formulario de rol funcional en su caché
   * individual.
   *
   * <p>Los formularios sin identificador corresponden a operaciones
   * de creación y no se almacenan en la caché de edición.</p>
   *
   * @param functionalRoleForm datos del formulario para un rol funcional recuperado.
   * @since 1.0.0
   */
  private saveFunctionalRoleFormAtCache(
    functionalRoleForm: FunctionalRoleForm
  ): void {

    if (functionalRoleForm.id == null) {
      return;
    }

    const key = `${STORAGE_FUNCTIONAL_ROLE_FORM_KEY}_${functionalRoleForm.id}`;

    this.storageCacheService.saveCache(key, functionalRoleForm);
  }


  // ============================================================
  // CACHE UPDATE METHODS
  // ============================================================

  /**
   * Actualiza el nombre de un rol funcional en todas las páginas
   * del listado que estén almacenadas en caché.
   *
   * <p>Conserva los metadatos de paginación y modifica únicamente
   * el elemento correspondiente dentro de content.</p>
   *
   * @param id identificador del rol funcional.
   * @param name nuevo nombre del rol funcional.
   * @since 1.0.0
   */
  private updateFunctionalRoleBasicListCache(
    id: number,
    name: string
  ): void {

    const cache = this.storageCacheService.readCache<
      FunctionalRolePageCache
    >(STORAGE_FUNCTIONAL_ROLE_BASIC_LIST_KEY);

    if (cache?.data == null) {
      return;
    }

    let hasChanges = false;

    const updatedCache: FunctionalRolePageCache = {};

    for (const [pageKey, response] of Object.entries(cache.data)) {

      const roleExists = response.content.some(role => role.id === id);

      if (!roleExists) {
        updatedCache[pageKey] = response;
        continue;
      }

      hasChanges = true;

      updatedCache[pageKey] = {
        ...response,
        content: response.content.map(role =>
          role.id === id
            ? { ...role, name }
            : role
        )
      };
    }

    if (!hasChanges) {
      return;
    }

    this.storageCacheService.saveCache(
      STORAGE_FUNCTIONAL_ROLE_BASIC_LIST_KEY,
      updatedCache
    );
  }


  /**
   * Invalida las cachés relacionadas con un rol funcional eliminado.
   *
   * <p>Se elimina la entrada completa del listado paginado porque
   * la eliminación puede modificar el número total de elementos,
   * el número de páginas y la distribución de los registros.</p>
   *
   * <p>También se invalidan las entradas individuales de detalle
   * y formulario asociadas al identificador recibido.</p>
   *
   * @param id identificador del rol funcional eliminado.
   * @since 1.0.0
   */
  private updateFunctionalRoleCacheAfterDelete(id: number): void {

    // Invalidar todas las páginas almacenadas.
    this.storageCacheService.invalidateCacheByKey(
      STORAGE_FUNCTIONAL_ROLE_BASIC_LIST_KEY
    );

    // Invalidar el detalle del rol funcional.
    this.storageCacheService.invalidateCacheByKey(
      `${STORAGE_FUNCTIONAL_ROLE_KEY}_${id}`
    );

    // Invalidar el formulario del rol funcional.
    this.storageCacheService.invalidateCacheByKey(
      `${STORAGE_FUNCTIONAL_ROLE_FORM_KEY}_${id}`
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
  private getFunctionalRolePageCacheKey(
    page: number,
    size: number
  ): string {
    return `${page}_${size}`;
  }


}
