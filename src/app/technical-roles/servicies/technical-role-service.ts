
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

import { environment } from '../../../environments/environment';

import { TechnicalRole, TechnicalRoleBasic } from '../models/technical-role.model';
import { TechnicalRoleForm } from '../models/technical-role-edit-response.model';

import {
  CreateAndUpdateTechnicalRoleFormCache,
  TechnicalRoleBasicCache,
  TechnicalRoleCache,
} from '@shared/caches/technical-role.cache';

import {
  CACHE_TTL,
  STORAGE_TECHNICAL_ROLE_FORM_KEY,
  STORAGE_TECHNICAL_ROLE_BASIC_LIST_KEY,
  STORAGE_TECHNICAL_ROLE_KEY,
} from '@shared/contants/storage.data';

/**
 * Servicio encargado de gestionar las operaciones HTTP y la caché
 * local de los roles técnicos.
 *
 * <p>Responsabilidades:</p>
 * <ul>
 *   <li>Consultar el listado básico de roles técnicos.</li>
 *   <li>Consultar el detalle de un rol técnico.</li>
 *   <li>Obtener los datos necesarios para editar un rol técnico.</li>
 *   <li>Crear, actualizar y eliminar roles técnicos.</li>
 *   <li>Gestionar la persistencia y caducidad de las cachés en localStorage.</li>
 *   <li>Mantener la coherencia de las cachés después de las operaciones
 *       de escritura.</li>
 * </ul>
 *
 * <p>Las entradas de caché utilizan una estructura común compuesta
 * por los datos almacenados y su marca temporal de creación.</p>
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root'
})
export class TechnicalRoleService {

  // ============================================================
  // DEPENDENCIES
  // ============================================================

  /** Cliente HTTP utilizado para comunicarse con el backend. */
  private readonly http = inject(HttpClient);

  /** URL base del recurso de roles técnicos. */
  private readonly apiUrl = `${environment.apiUrl}/technical-roles`;


  // ============================================================
  // PUBLIC METHODS
  // ============================================================

  /**
   * Obtiene el listado básico de roles técnicos.
   *
   * <p>Primero comprueba si existe una entrada válida en caché.
   * Si está disponible y no se fuerza la actualización, devuelve
   * los datos almacenados sin realizar una petición HTTP.</p>
   *
   * <p>En caso contrario, consulta el backend y actualiza la caché
   * con el resultado recibido.</p>
   *
   * @param forceRefresh indica si debe ignorarse la caché y consultar
   *                     directamente el backend
   * @returns Observable con el listado básico de roles técnicos
   * @since 1.0.0
   */
  public findAllTechnicalRolesBasic(
    forceRefresh: boolean = false
  ): Observable<TechnicalRoleBasic[]> {

    const cachedTechnicalRoles = this.getTechnicalRoleListFromCacheByKey();

    if (cachedTechnicalRoles !== null && !forceRefresh) {
      console.debug('[TechnicalRole] Devolviendo datos de caché');

      return of(cachedTechnicalRoles);
    }

    const url = `${this.apiUrl}/basic-list`;

    console.debug('[TechnicalRole] Ejecutando petición HTTP:', url);

    return this.http.get<TechnicalRoleBasic[]>(url).pipe(
      tap(list => {
        console.debug('[TechnicalRole] Respuesta recibida:', list);

        this.saveTechnicalRoleBasicListAtCache(list);
      })
    );
  }

  /**
   * Obtiene el detalle de un rol técnico por su identificador.
   *
   * <p>Comprueba primero la caché individual del rol. Si no existe,
   * ha caducado o se fuerza la actualización, consulta el backend.</p>
   *
   * @param id identificador del rol técnico
   * @param forceRefresh indica si debe ignorarse la caché
   * @returns Observable con el detalle del rol técnico
   * @since 1.0.0
   */
  public findById(
    id: number,
    forceRefresh: boolean = false
  ): Observable<TechnicalRole> {

    const cachedTechnicalRole = this.getTechnicalRoleFromCacheByKey(id);

    if (cachedTechnicalRole !== null && !forceRefresh) {
      console.debug('[TechnicalRole] Devolviendo datos de caché');

      return of(cachedTechnicalRole);
    }

    const url = `${this.apiUrl}/${id}`;

    console.debug('[TechnicalRole] Ejecutando petición HTTP:', url);

    return this.http.get<TechnicalRole>(url).pipe(
      tap(result => {
        console.debug('[TechnicalRole] Respuesta recibida:', result);

        this.saveTechnicalRoleAtCache(result);
      })
    );
  }

  /**
   * Obtiene los datos de un rol técnico necesarios para su edición.
   *
   * <p>Utiliza la caché individual del formulario cuando está vigente.
   * En caso contrario, consulta el endpoint de edición y almacena
   * la respuesta recibida.</p>
   *
   * @param id identificador del rol técnico
   * @param forceRefresh indica si debe ignorarse la caché
   * @returns Observable con los datos del formulario de edición
   * @since 1.0.0
   */
  public editById(
    id: number,
    forceRefresh: boolean = false
  ): Observable<TechnicalRoleForm> {

    const cachedTechnicalRole = this.getTechnicalRoleFormFromCacheByKey(id);

    if (cachedTechnicalRole !== null && !forceRefresh) {
      console.debug('[TechnicalRole] Devolviendo datos de caché');

      return of(cachedTechnicalRole);
    }

    const url = `${this.apiUrl}/edit/${id}`;

    console.debug('[TechnicalRole] Ejecutando petición HTTP:', url);

    return this.http.get<TechnicalRoleForm>(url).pipe(
      tap(result => {
        console.debug('[TechnicalRole] Respuesta recibida:', result);

        this.saveTechnicalRoleFormAtCache(result);
      })
    );
  }

  /**
   * Crea o actualiza un rol técnico.
   *
   * <p>Determina la operación a realizar mediante el identificador
   * del formulario:</p>
   *
   * <ul>
   *   <li>Si existe un identificador, ejecuta una petición PUT.</li>
   *   <li>Si no existe, ejecuta una petición POST.</li>
   * </ul>
   *
   * <p>Después de una actualización, sincroniza las cachés individuales
   * y el nombre del rol en el listado básico, además de invalidar
   * la caché del formulario.</p>
   *
   * <p>Después de una creación, invalida el listado básico para que
   * la siguiente consulta obtenga los datos actualizados del backend.</p>
   *
   * @param data datos del formulario de creación o edición
   * @returns Observable con el rol técnico creado o actualizado
   * @since 1.0.0
   */
  public updatedAndCreated(data: TechnicalRoleForm): Observable<TechnicalRole> {

    const { id, ...body } = data;

    // ----------------------------------------------------------
    // UPDATE
    // ----------------------------------------------------------

    if (id != null) {
      const url = `${this.apiUrl}/${id}`;

      console.debug('[TechnicalRole] Ejecutando petición HTTP PUT:', url);

      return this.http.put<TechnicalRole>(url, body).pipe(
        tap(result => {
          console.debug('[TechnicalRole] Rol técnico actualizado:', result);

          // Actualizar la caché individual del rol.
          this.saveTechnicalRoleAtCache(result);

          // Actualizar el nombre del rol en el listado básico.
          this.updateTechnicalRoleBasicListCache(result.id, result.name);

          // Invalidar la caché del formulario de edición.
          this.invalidateCacheByKey(
            `${STORAGE_TECHNICAL_ROLE_FORM_KEY}_${id}`
          );
        })
      );
    }

    // ----------------------------------------------------------
    // CREATE
    // ----------------------------------------------------------

    const url = this.apiUrl;

    console.debug('[TechnicalRole] Ejecutando petición HTTP POST:', url);

    return this.http.post<TechnicalRole>(url, body).pipe(
      tap(result => {
        console.debug('[TechnicalRole] Rol técnico creado:', result);

        // El listado básico debe obtenerse nuevamente del backend.
        this.invalidateCacheByKey(STORAGE_TECHNICAL_ROLE_BASIC_LIST_KEY);
      })
    );
  }

  /**
   * Elimina un rol técnico por su identificador.
   *
   * <p>Si la eliminación finaliza correctamente, actualiza las cachés
   * locales relacionadas con el rol eliminado:</p>
   *
   * <ul>
   *   <li>Elimina el rol del listado básico almacenado.</li>
   *   <li>Elimina la caché individual del detalle.</li>
   *   <li>Elimina la caché individual del formulario de edición.</li>
   * </ul>
   *
   * <p>No realiza ninguna petición GET adicional.</p>
   *
   * @param id identificador del rol técnico
   * @returns Observable que completa cuando finaliza la eliminación
   * @since 1.0.0
   */
  public delete(id: number): Observable<void> {

    const url = `${this.apiUrl}/${id}`;

    console.debug('[TechnicalRole] Ejecutando petición HTTP DELETE:', url);

    return this.http.delete<void>(url).pipe(
      tap(() => {
        console.debug('[TechnicalRole] Rol técnico eliminado:', id);

        this.updateTechnicalRoleCacheAfterDelete(id);
      })
    );
  }


  // ============================================================
  // LOCAL STORAGE MANAGEMENT
  // ============================================================

  /**
   * Elimina una entrada de localStorage mediante su clave.
   *
   * @param key clave de la entrada que se desea eliminar
   * @returns void
   * @since 1.0.0
   */
  private invalidateCacheByKey(key: string): void {
    localStorage.removeItem(key);
  }

  /**
   * Obtiene el contenido almacenado en localStorage mediante su clave.
   *
   * @param key clave de la entrada que se desea recuperar
   * @returns contenido almacenado o null si no existe
   * @since 1.0.0
   */
  private getCacheByKey(key: string): string | null {
    return localStorage.getItem(key);
  }

  /**
   * Recupera y valida una entrada de caché.
   *
   * <p>Comprueba que la entrada exista, que su estructura sea válida
   * y que no haya superado el tiempo de vida configurado.</p>
   *
   * <p>Si la entrada está caducada o contiene datos corruptos,
   * se elimina automáticamente de localStorage.</p>
   *
   * @param key clave de la entrada de caché
   * @returns entrada de caché válida o null si no existe, ha caducado
   *          o no puede recuperarse
   * @since 1.0.0
   */
  private readCache<TCache extends {
    data: unknown;
    timestamp: number;
  }>(key: string): TCache | null {

    const cached = this.getCacheByKey(key);

    if (cached === null) {
      return null;
    }

    try {
      const cache = JSON.parse(cached) as TCache;

      const isValid =
        cache !== null &&
        typeof cache === 'object' &&
        typeof cache.timestamp === 'number' &&
        'data' in cache;

      if (!isValid) {
        this.invalidateCacheByKey(key);
        return null;
      }

      const expired = Date.now() - cache.timestamp > CACHE_TTL;

      if (expired) {
        this.invalidateCacheByKey(key);
        return null;
      }

      return cache;

    } catch (error) {
      console.debug(
        `[TechnicalRole] Error al recuperar la caché "${key}":`,
        error
      );

      this.invalidateCacheByKey(key);

      return null;
    }
  }

  /**
   * Almacena datos en localStorage junto con su marca temporal.
   *
   * <p>La marca temporal permite comprobar posteriormente si la
   * entrada ha superado el tiempo de vida configurado.</p>
   *
   * @param key clave de la entrada de caché
   * @param data datos que se desean almacenar
   * @returns void
   * @since 1.0.0
   */
  private saveCache<T>(key: string, data: T): void {

    const cache = {
      data,
      timestamp: Date.now()
    };

    localStorage.setItem(key, JSON.stringify(cache));
  }


  // ============================================================
  // CACHE READ METHODS
  // ============================================================

  /**
   * Recupera el listado básico de roles técnicos desde la caché.
   *
   * @returns listado almacenado o null si no existe o ha caducado
   * @since 1.0.0
   */
  private getTechnicalRoleListFromCacheByKey(): TechnicalRoleBasic[] | null {

    const key = STORAGE_TECHNICAL_ROLE_BASIC_LIST_KEY;

    const cache = this.readCache<TechnicalRoleBasicCache>(key);

    return cache?.data ?? null;
  }

  /**
   * Recupera los datos de edición de un rol técnico desde la caché.
   *
   * @param id identificador del rol técnico
   * @returns datos del formulario o null si no existe o ha caducado
   * @since 1.0.0
   */
  private getTechnicalRoleFormFromCacheByKey(
    id: number
  ): TechnicalRoleForm | null {

    const key = `${STORAGE_TECHNICAL_ROLE_FORM_KEY}_${id}`;

    const cache = this.readCache<CreateAndUpdateTechnicalRoleFormCache>(key);

    return cache?.data ?? null;
  }

  /**
   * Recupera el detalle de un rol técnico desde la caché.
   *
   * @param id identificador del rol técnico
   * @returns detalle almacenado o null si no existe o ha caducado
   * @since 1.0.0
   */
  private getTechnicalRoleFromCacheByKey(id: number): TechnicalRole | null {

    const key = `${STORAGE_TECHNICAL_ROLE_KEY}_${id}`;

    const cache = this.readCache<TechnicalRoleCache>(key);

    return cache?.data ?? null;
  }


  // ============================================================
  // CACHE SAVE METHODS
  // ============================================================

  /**
   * Guarda el listado básico de roles técnicos en la caché.
   *
   * @param technicalRoleBasicList listado básico que se desea almacenar
   * @returns void
   * @since 1.0.0
   */
  private saveTechnicalRoleBasicListAtCache(
    technicalRoleBasicList: TechnicalRoleBasic[]
  ): void {

    this.saveCache(
      STORAGE_TECHNICAL_ROLE_BASIC_LIST_KEY,
      technicalRoleBasicList
    );
  }

  /**
   * Guarda el detalle de un rol técnico en su caché individual.
   *
   * @param technicalRole detalle del rol técnico
   * @returns void
   * @since 1.0.0
   */
  private saveTechnicalRoleAtCache(technicalRole: TechnicalRole): void {

    const key = `${STORAGE_TECHNICAL_ROLE_KEY}_${technicalRole.id}`;

    this.saveCache(key, technicalRole);
  }

  /**
   * Guarda los datos de un formulario de edición en su caché individual.
   *
   * <p>Los formularios sin identificador corresponden a operaciones
   * de creación y no se almacenan en la caché de edición.</p>
   *
   * @param technicalRoleForm datos del formulario
   * @returns void
   * @since 1.0.0
   */
  private saveTechnicalRoleFormAtCache(
    technicalRoleForm: TechnicalRoleForm
  ): void {

    if (technicalRoleForm.id == null) {
      return;
    }

    const key = `${STORAGE_TECHNICAL_ROLE_FORM_KEY}_${technicalRoleForm.id}`;

    this.saveCache(key, technicalRoleForm);
  }


  // ============================================================
  // CACHE UPDATE METHODS
  // ============================================================

  /**
   * Actualiza el nombre de un rol técnico en la caché del listado básico.
   *
   * <p>Si el listado existe y sigue vigente, sustituye el nombre
   * del rol correspondiente y guarda nuevamente el listado.</p>
   *
   * <p>Si no existe una entrada válida, no realiza ninguna operación.
   * La siguiente consulta obtendrá los datos directamente del backend.</p>
   *
   * @param id identificador del rol técnico
   * @param name nuevo nombre del rol técnico
   * @returns void
   * @since 1.0.0
   */
  private updateTechnicalRoleBasicListCache(
    id: number,
    name: string
  ): void {

    const roles = this.getTechnicalRoleListFromCacheByKey();

    if (roles === null) {
      return;
    }

    const roleExists = roles.some(role => role.id === id);

    if (!roleExists) {
      return;
    }

    const updatedRoles = roles.map(role =>
      role.id === id
        ? { ...role, name }
        : role
    );

    this.saveTechnicalRoleBasicListAtCache(updatedRoles);
  }

  /**
   * Actualiza las cachés relacionadas con un rol técnico eliminado.
   *
   * <p>Elimina el rol del listado básico y limpia sus entradas
   * individuales de detalle y formulario.</p>
   *
   * @param id identificador del rol técnico eliminado
   * @returns void
   * @since 1.0.0
   */
  private updateTechnicalRoleCacheAfterDelete(id: number): void {

    const roles = this.getTechnicalRoleListFromCacheByKey();

    if (roles !== null) {
      this.saveTechnicalRoleBasicListAtCache(
        roles.filter(role => role.id !== id)
      );
    }

    this.invalidateCacheByKey(`${STORAGE_TECHNICAL_ROLE_KEY}_${id}`);

    this.invalidateCacheByKey(`${STORAGE_TECHNICAL_ROLE_FORM_KEY}_${id}`);
  }

}
