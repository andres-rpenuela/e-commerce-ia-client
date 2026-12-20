# Shared Pagination Component

Componente compartido de paginación para Angular, diseñado para gestionar la navegación entre páginas de resultados y la selección del número de elementos que se muestran por página.

Está construido con **Angular Signals**, **Tailwind CSS v4** y **DaisyUI**, y utiliza un diseño responsive que se adapta al espacio disponible del componente padre.

La solución se apoya en dos responsabilidades diferenciadas:

- **SharedPaginationComponent:** componente presentacional encargado de mostrar los controles y emitir los eventos de navegación.
- **PaginationService:** servicio encargado de centralizar las opciones, validaciones y estado del tamaño de página y del total de registros.

El componente padre conserva la responsabilidad de solicitar los datos al backend y gestionar la página actual.

## Índice

1. [Características](#características)
2. [Ubicación](#ubicación)
3. [Arquitectura](#arquitectura)
4. [Uso básico](#uso-básico)
5. [API del componente](#api-del-componente)
6. [Integración con Signals](#integración-con-signals)
7. [PaginationService](#paginationservice)
8. [Paginación server-side](#paginación-server-side)
9. [Opciones de configuración](#opciones-de-configuración)
10. [Comportamiento responsive](#comportamiento-responsive)
11. [Consideraciones](#consideraciones)

---

## Características

- Navegación entre páginas mediante botones anterior y siguiente.
- Navegación directa mediante números de página.
- Indicadores de puntos suspensivos para conjuntos de páginas grandes.
- Selector del número de elementos por página.
- Opciones de tamaño calculadas dinámicamente según el total de registros.
- Posibilidad de mostrar todos los registros cuando el total no supera el máximo permitido.
- Conservación del tamaño de página seleccionado durante las actualizaciones.
- Información del rango de registros mostrado.
- Deshabilitación automática de controles durante la carga.
- Diseño responsive adaptable al ancho del contenedor padre.
- Integración mediante Angular Signals y Outputs.
- Servicio centralizado para las validaciones y opciones de paginación.
- Compatible con paginación server-side.
- No realiza peticiones HTTP ni gestiona directamente los datos de los listados.

## Ubicación

```text
shared/
├── components/
│   └── pagination/
│       ├── pagination.component.ts
│       ├── pagination.component.html
│       └── pagination.component.css
│
└── servicies/
    └── pagination/
        └── pagination.service.ts
```

## Arquitectura

La paginación se divide en tres responsabilidades:

| Elemento | Responsabilidad |
|---|---|
| `PaginationService` | Centraliza las opciones, el estado compartido y las validaciones de paginación. |
| `SharedPaginationComponent` | Representa visualmente los controles y emite eventos. |
| Componente padre | Gestiona la página actual, las peticiones HTTP y la actualización de los datos. |

### Flujo de funcionamiento

```text
             COMPONENTE PADRE
                    |
                    |
          Solicita datos al backend
                    |
                    v
              BACKEND API
                    |
                    |
          Devuelve PageResponse
                    |
                    v
             COMPONENTE PADRE
                    |
          Actualiza los metadatos
                    |
          +---------+----------+
          |                    |
          v                    v
   PaginationService    PageHeaderService
          |
          |
   Calcula las opciones
          |
          v
 SharedPaginationComponent
          |
          |
   Emite pageChange o
   pageSizeChange
          |
          v
     COMPONENTE PADRE
          |
          |
     Nueva petición HTTP
```

## Uso básico

El componente se importa en el componente padre y se configura mediante sus inputs.

Los cambios de página y tamaño se notifican al padre mediante sus outputs.

### 1. Importar el componente

```typescript
import { Component, inject } from '@angular/core';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { PaginationService } from '@shared/servicies/pagination/pagination.services';

@Component({
  selector: 'app-example-list',
  standalone: true,
  imports: [
    PaginationComponent
  ],
  providers: [
    PaginationService
  ],
  templateUrl: './example-list.component.html'
})
export class ExampleListComponent {

  protected readonly paginationService = inject(PaginationService);

  // Implementación del componente padre.
}
```

**Importante:** proporcionar `PaginationService` en el componente padre permite que cada listado tenga su propio estado de paginación. Aunque el servicio dispone de `providedIn: 'root'`, esta configuración crea una instancia independiente para el listado.

### 2. Añadirlo al HTML

```html
<shared-pagination
  [currentPage]="currentPage()"
  [pageSize]="paginationService.pageSize()"
  [totalItems]="paginationService.totalItems()"
  [totalPages]="totalPages()"
  [hasPrevious]="hasPrevious()"
  [hasNext]="hasNext()"
  [loading]="loading()"
  [pageSizeOptions]="paginationService.pageSizeOptions()"
  (pageChange)="changePage($event)"
  (pageSizeChange)="changePageSize($event)"
/>
```

El componente padre obtiene las opciones dinámicas directamente desde `PaginationService`, sin necesidad de implementar un `computed` adicional.

---

## API del componente

### Inputs

| Input | Tipo | Obligatorio | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `currentPage` | `number` | Sí | — | Página actual, utilizando índice base cero. |
| `pageSize` | `number` | Sí | — | Número de elementos por página. |
| `totalItems` | `number` | Sí | — | Número total de elementos disponibles. |
| `totalPages` | `number` | Sí | — | Número total de páginas. |
| `hasPrevious` | `boolean` | Sí | — | Indica si existe una página anterior. |
| `hasNext` | `boolean` | Sí | — | Indica si existe una página siguiente. |
| `loading` | `boolean` | No | `false` | Indica si hay una petición en curso. |
| `pageSizeOptions` | `number[]` | No | `[5, 10, 20, 50, 100]` | Opciones disponibles en el selector de elementos por página. |

### Outputs

| Output | Tipo | Descripción |
|---|---|---|
| `pageChange` | `number` | Emite el índice de la página seleccionada, base cero. |
| `pageSizeChange` | `number` | Emite el nuevo número de elementos por página. |

### Ejemplo de Inputs

```typescript
readonly currentPage = signal(0);
readonly totalPages = signal(10);

readonly hasPrevious = signal(false);
readonly hasNext = signal(true);
readonly loading = signal(false);
```

El tamaño de página, el total de registros y las opciones disponibles se obtienen desde `PaginationService`.

---

## Integración con Signals

El componente de paginación no mantiene un estado independiente. El componente padre controla la navegación mediante Signals y utiliza `PaginationService` para centralizar las operaciones comunes.

### Cambiar de página

```typescript
/**
 * Cambia a la página solicitada desde el componente de paginación.
 *
 * @param page Índice de la página de destino (base cero).
 */
protected changePage(page: number): void {
  if (
    !this.paginationService.canChangePage(
      page,
      this.currentPage(),
      this.totalPages(),
      this.loading()
    )
  ) {
    return;
  }

  this.currentPage.set(page);
  this.loadData();
}
```

### Cambiar el tamaño de página

```typescript
/**
 * Actualiza el tamaño de página seleccionado.
 *
 * Al modificar el tamaño, se vuelve a la primera página
 * para evitar solicitar una página que ya no exista.
 *
 * @param size Nuevo tamaño de página.
 */
protected changePageSize(size: number): void {
  if (
    !this.paginationService.canChangePageSize(
      size,
      this.paginationService.pageSize(),
      this.loading()
    )
  ) {
    return;
  }

  this.paginationService.setPageSize(size);
  this.currentPage.set(0);

  this.loadData();
}
```

---

## PaginationService

Servicio encargado de centralizar la configuración, el estado y las operaciones comunes de paginación.

Sus responsabilidades principales son:

- Mantener el número total de registros.
- Mantener el tamaño de página seleccionado.
- Calcular dinámicamente las opciones disponibles.
- Validar los cambios de página.
- Validar los cambios de tamaño de página.
- Aplicar el límite máximo permitido.

### Configuración

```typescript
/** Tamaños de página disponibles por defecto. */
private readonly DEFAULT_PAGE_SIZE_OPTIONS: number[] = [5, 10, 20, 50];

/** Tamaño máximo de página permitido. */
readonly MAX_PAGE_SIZE = 100;
```

### Estado mediante Signals

```typescript
/** Número total de registros. */
readonly totalItems = signal<number>(0);

/** Tamaño de página seleccionado. */
readonly pageSize = signal<number>(10);
```

### Opciones dinámicas

La propiedad `pageSizeOptions` utiliza `computed()` para calcular las opciones disponibles en función del total de registros y del tamaño seleccionado.

```typescript
readonly pageSizeOptions = computed<number[]>(() => {
  const total = this.totalItems();
  const currentSize = this.pageSize();

  const options = this.DEFAULT_PAGE_SIZE_OPTIONS.filter(
    size => size <= this.MAX_PAGE_SIZE && size < total
  );

  if (total > 0 && total <= this.MAX_PAGE_SIZE) {
    options.push(total);
  }

  options.push(currentSize);

  return [...new Set(options)].sort((a, b) => a - b);
});
```

Ejemplos de comportamiento:

| Total de registros | Opciones calculadas |
|---:|---|
| 3 | `[3, 10]` |
| 13 | `[5, 10, 13]` |
| 35 | `[5, 10, 20, 35]` |
| 80 | `[5, 10, 20, 50, 80]` |
| 150 | `[5, 10, 20, 50]` |

El tamaño actualmente seleccionado se conserva siempre, aunque no esté incluido en las opciones predeterminadas.

### Validación de cambios de página

```typescript
canChangePage(
  page: number,
  currentPage: number,
  totalPages: number,
  loading: boolean
): boolean {
  return (
    Number.isInteger(page) &&
    page >= 0 &&
    page < totalPages &&
    page !== currentPage &&
    !loading
  );
}
```

### Validación de cambios de tamaño

```typescript
canChangePageSize(
  size: number,
  currentSize: number,
  loading: boolean
): boolean {
  return (
    Number.isInteger(size) &&
    size >= 1 &&
    size <= this.MAX_PAGE_SIZE &&
    size !== currentSize &&
    !loading
  );
}
```

### Actualización del total de registros

```typescript
setTotalItems(total: number): void {
  this.totalItems.set(Math.max(0, total));
}
```

### Actualización del tamaño de página

```typescript
setPageSize(size: number): boolean {
  if (
    !Number.isInteger(size) ||
    size < 1 ||
    size > this.MAX_PAGE_SIZE
  ) {
    return false;
  }

  this.pageSize.set(size);
  return true;
}
```

---

## Paginación server-side

El componente está pensado para trabajar con paginación gestionada por el backend.

Esto significa que no recibe todos los registros para dividirlos localmente, sino que el componente padre solicita al servidor únicamente los elementos correspondientes a la página seleccionada.

### Ejemplo de respuesta del backend

```json
{
  "content": [
    {
      "id": 1,
      "name": "Administrator"
    },
    {
      "id": 2,
      "name": "Manager"
    }
  ],
  "first": true,
  "hasNext": true,
  "hasPrevious": false,
  "last": false,
  "page": 0,
  "size": 10,
  "totalElements": 13,
  "totalPages": 2
}
```

### Modelo PageResponse

```typescript
export interface PageResponse<T> {
  content: T[];
  first: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  last: boolean;
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
```

### Actualizar el estado con la respuesta

El componente padre actualiza los registros y los metadatos recibidos del backend.

```typescript
/**
 * Actualiza los datos y metadatos de paginación.
 *
 * @param response Respuesta paginada del backend.
 */
private updatePagination(
  response: PageResponse<FunctionalRoleBasic>
): void {
  this.functionalRoleBasicList.set(response.content);

  this.currentPage.set(response.page);
  this.paginationService.setPageSize(response.size);
  this.paginationService.setTotalItems(response.totalElements);

  this.totalPages.set(response.totalPages);

  this.hasPrevious.set(response.hasPrevious);
  this.hasNext.set(response.hasNext);
}
```

### Ejemplo de petición HTTP

El servicio debe recibir el número de página y el tamaño solicitado:

```typescript
findAllFunctionalRoleBasic(
  forceRefresh = false,
  page = 0,
  size = 10
): Observable<PageResponse<FunctionalRoleBasic>> {
  return this.http.get<PageResponse<FunctionalRoleBasic>>(
    this.apiUrl,
    {
      params: {
        page: page.toString(),
        size: size.toString()
      }
    }
  );
}
```

El componente padre utiliza estos parámetros para solicitar los datos:

```typescript
private loadData(): void {
  if (this.loading()) {
    return;
  }

  this.loading.set(true);

  this.functionalRoleService.findAllFunctionalRoleBasic(
    false,
    this.currentPage(),
    this.paginationService.pageSize()
  )
  .pipe(
    finalize(() => this.loading.set(false))
  )
  .subscribe({
    next: response => this.updatePagination(response),
    error: error => this.httpErrorHandler.handle(error)
  });
}
```

---

## Opciones de configuración

### 1. Tamaño de página

El servicio permite configurar los tamaños predeterminados y el máximo permitido.

Por defecto:

```typescript
private readonly DEFAULT_PAGE_SIZE_OPTIONS: number[] = [5, 10, 20, 50];

readonly MAX_PAGE_SIZE = 100;
```

Para modificar las opciones, basta con actualizar la configuración del servicio.

El componente padre no necesita implementar su propio `computed` ni mantener un array independiente de opciones.

### 2. Estado de carga

El input `loading` permite bloquear los controles mientras se ejecuta una petición.

```html
<shared-pagination
  ...
  [loading]="loading()"
/>
```

Cuando `loading()` es `true`:

- Se deshabilita el selector.
- Se deshabilitan los botones anterior y siguiente.
- Se deshabilitan los números de página.

### 3. Número de páginas

La navegación se adapta al número de páginas disponibles:

- Cuando hay pocas páginas, muestra todos los números.
- Cuando hay muchas páginas, utiliza puntos suspensivos.
- Mantiene visible la primera y última página.
- Muestra páginas cercanas a la página actual.

### 4. Información de registros

El componente calcula automáticamente el rango de registros mostrado:

```text
Showing 1 - 10 of 100
```

El rango se calcula utilizando:

```typescript
firstItem = currentPage * pageSize + 1;

lastItem = Math.min(
  (currentPage + 1) * pageSize,
  totalItems
);
```

Cuando no existen registros, el rango mostrado debe ser `0 - 0 of 0`.

---

## Comportamiento responsive

El componente adapta su distribución al espacio disponible.

| Dispositivo | Comportamiento |
|---|---|
| Móvil | Información y selector en la parte superior; navegación debajo. |
| Tablet | Información y selector pueden compartir una fila; navegación debajo. |
| Escritorio | Información y selector a la izquierda; navegación a la derecha. |

El componente utiliza `w-full` y `min-w-0` para adaptarse al ancho del contenedor padre sin provocar desbordamientos innecesarios.

## Consideraciones

1. **Índice base cero:** `currentPage` y `pageChange` trabajan con índices que comienzan en `0`. Los números visibles para el usuario comienzan en `1`.

2. **Responsabilidad del padre:** el componente no realiza peticiones HTTP, no administra caché y no modifica los datos de la lista.

3. **Estado de paginación:** `PaginationService` centraliza el total de registros y el tamaño de página. El componente padre conserva el control de la página actual y de los metadatos de navegación.

4. **Opciones dinámicas:** `pageSizeOptions` se calcula automáticamente según el total de registros y el tamaño seleccionado.

5. **Cambio de tamaño:** cuando se modifica `pageSize`, se recomienda volver a la primera página.

6. **Carga:** el padre debe actualizar `loading` durante las peticiones para evitar interacciones simultáneas.

7. **Validación:** el servicio centraliza las validaciones del cliente, pero el backend sigue siendo responsable de validar los parámetros de paginación.

8. **Aislamiento:** cuando cada listado debe mantener su propio estado, `PaginationService` debe proporcionarse en el componente padre mediante `providers: [PaginationService]`.

9. **Contenedor:** el componente debe colocarse dentro de un contenedor que permita ocupar el ancho disponible, evitando restricciones de anchura innecesarias.

---

**Resumen:** `SharedPaginationComponent` es un componente presentacional reutilizable. `PaginationService` centraliza las opciones, el estado compartido y las validaciones, mientras que cada componente padre conserva el control de la navegación, las peticiones HTTP y la actualización de los datos.
