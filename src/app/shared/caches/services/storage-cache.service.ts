
import { Injectable } from '@angular/core';
import { StorageCacheEntry } from '@shared/caches/models/storage-cache-entry.model';
import { CACHE_TTL } from '@shared/contants/storage.data';

/**
 * Servicio compartido para gestionar entradas de caché
 * almacenadas en localStorage.
 *
 * <p>Centraliza las operaciones de lectura, escritura,
 * validación, caducidad e invalidación de caché.</p>
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Injectable({
  providedIn: 'root'
})
export class StorageCacheService {

  /**
   * Elimina una entrada de localStorage.
   *
   * @param key clave de la entrada que se desea eliminar
   */
  invalidateCacheByKey(key: string): void {
    localStorage.removeItem(key);
  }

  /**
   * Obtiene el contenido almacenado en localStorage mediante su clave.
   *
   * @param key clave de la entrada que se desea recuperar
   * @returns contenido almacenado o null si no existe
   * @since 1.0.0
   */
  getCacheByKey(key: string): string | null {
    return localStorage.getItem(key);
  }

  /**
   * Recupera una entrada de caché y comprueba su validez.
   *
   * <p>Comprueba que la entrada exista, tenga una estructura
   * válida y no haya superado el tiempo de vida configurado.</p>
   *
   * <p>Si la entrada está caducada o contiene datos corruptos,
   * se elimina automáticamente.</p>
   *
   * @template T tipo de datos almacenados
   * @param key clave de la entrada de caché
   * @param ttl tiempo de vida máximo expresado en milisegundos
   * @returns entrada válida o null si no existe o no es válida
   */
  readCache<T>(key: string, ttl: number = CACHE_TTL): StorageCacheEntry<T> | null {
    const cached = localStorage.getItem(key);

    if (cached === null) {
      return null;
    }

    try {
      const cache: unknown = JSON.parse(cached);

      if (!this.isValidCache<T>(cache)) {
        this.invalidateCacheByKey(key);
        return null;
      }

      const expired = Date.now() - cache.timestamp > ttl;

      if (expired) {
        this.invalidateCacheByKey(key);
        return null;
      }

      return cache;

    } catch (error) {
      console.debug(
        `[StorageCache] Error al recuperar la caché "${key}":`,
        error
      );

      this.invalidateCacheByKey(key);
      return null;
    }
  }

  /**
   * Almacena datos en localStorage junto con su marca temporal.
   *
   * @template T tipo de datos almacenados
   * @param key clave de la entrada de caché
   * @param data datos que se desean almacenar
   */
  saveCache<T>(key: string, data: T): void {
    const cache: StorageCacheEntry<T> = {
      data,
      timestamp: Date.now()
    };

    localStorage.setItem(key, JSON.stringify(cache));
  }

  /**
   * Comprueba que una entrada tenga la estructura esperada.
   *
   * @template T tipo de datos almacenados
   * @param cache entrada que se desea validar
   * @returns true si la estructura es válida
   */
  private isValidCache<T>(
    cache: unknown
  ): cache is StorageCacheEntry<T> {

    return (
      cache !== null &&
      typeof cache === 'object' &&
      'data' in cache &&
      'timestamp' in cache &&
      typeof cache.timestamp === 'number' &&
      Number.isFinite(cache.timestamp)
    );
  }
}
