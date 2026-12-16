/**
 * Representa una entrada almacenada en caché.
 *
 * @template T tipo de datos almacenados
 */
export interface StorageCacheEntry<T> {
  data: T;
  timestamp: number;
}
