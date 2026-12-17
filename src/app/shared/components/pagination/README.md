# Shared Pagination Component

Componente compartido de paginación para Angular, diseñado para gestionar la navegación entre páginas de resultados y la selección del número de elementos que se muestran por página.

Está construido con **Angular Signals**, **Tailwind CSS v4** y **DaisyUI**, y utiliza un diseño responsive que se adapta al espacio disponible del componente padre.

## Índice

1. [Características](#características)
2. [Ubicación](#ubicación)
3. [Uso básico](#uso-básico)
4. [API del componente](#api-del-componente)
5. [Integración con Signals](#integración-con-signals)
6. [Paginación server-side](#paginación-server-side)
7. [Opciones de configuración](#opciones-de-configuración)
8. [Comportamiento responsive](#comportamiento-responsive)
9. [Consideraciones](#consideraciones)

---

## Características

- Navegación entre páginas mediante botones anterior y siguiente.
- Navegación directa mediante números de página.
- Indicadores de puntos suspensivos para conjuntos de páginas grandes.
- Selector del número de elementos por página.
- Información del rango de registros mostrado.
- Deshabilitación automática de controles durante la carga.
- Diseño responsive adaptable al ancho del contenedor padre.
- Integración mediante Angular Signals y Outputs.
- Compatible con paginación server-side.
- No gestiona internamente los datos ni realiza peticiones HTTP.

## Ubicación

```text
shared/
└── components/
    └── pagination/
        ├── pagination.component.ts
        └── pagination.component.html
```

## Uso básico

El componente se importa en el componente padre y se configura mediante sus inputs.

Los cambios de página y tamaño se notifican al padre mediante sus outputs.

### 1. Importar el componente

```typescript
import { Component } from '@angular/core';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';

@Component({
  selector: 'app-example-list',
  standalone: true,
  imports: [
    PaginationComponent
  ],
  templateUrl: './example-list.component.html'
})
export class ExampleListComponent {
  // Implementación del componente padre.
}
```

### 2. Añadirlo al HTML

```html
<shared-pagination
  [currentPage]="currentPage()"
  [pageSize]="pageSize()"
  [totalItems]="totalItems()"
  [totalPages]="totalPages()"
  [hasPrevious]="hasPrevious()"
  [hasNext]="hasNext()"
  [loading]="loading()"
  [pageSizeOptions]="pageSizeOptions()"
  (pageChange)="changePage($event)"
  (pageSizeChange)="changePageSize($event)"
/>
```

El componente padre es responsable de mantener el estado de paginación y actualizar los datos cuando se produce un cambio.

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
readonly pageSize = signal(10);
readonly totalItems = signal(100);
readonly totalPages = signal(10);

readonly hasPrevious = signal(false);
readonly hasNext = signal(true);
readonly loading = signal(false);

readonly pageSizeOptions = signal<number[]>([
  5, 10, 20, 50, 100
]);
```

---

## Integración con Signals

El componente de paginación no mantiene un estado independiente. El componente padre controla los valores mediante Signals.

### Cambiar de página

```typescript
/**
 * Cambia a la página solicitada.
 *
 * @param page Índice de la página de destino (base cero).
 */
protected changePage(page: number): void {
  if (
    !Number.isInteger(page) ||
    page < 0 ||
    page >= this.totalPages() ||
    this.loading() ||
    page === this.currentPage()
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
 * Actualiza el número de elementos mostrados por página.
 *
 * Al modificar el tamaño, se vuelve a la primera página
 * para evitar solicitar una página que ya no exista.
 *
 * @param size Nuevo número de elementos por página.
 */
protected changePageSize(size: number): void {
  if (
    !Number.isInteger(size) ||
    size < 1 ||
    size > 100 ||
    this.loading()
  ) {
    return;
  }

  if (this.pageSize() === size) {
    return;
  }

  this.pageSize.set(size);
  this.currentPage.set(0);

  this.loadData();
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

```typescript
/**
 * Actualiza los datos y metadatos de paginación.
 *
 * @param response Respuesta paginada del backend.
 */
private updatePagination(response: PageResponse<FunctionalRoleBasic>): void {
  this.functionalRoleBasicList.set(response.content);

  this.currentPage.set(response.page);
  this.pageSize.set(response.size);

  this.totalItems.set(response.totalElements);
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
    this.pageSize()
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

El input `pageSizeOptions` permite personalizar las opciones disponibles en el selector.

```typescript
readonly pageSizeOptions = signal<number[]>([
  5,
  10,
  20,
  50,
  100
]);
```

Por ejemplo, para mostrar únicamente 10, 25 y 50 elementos:

```typescript
readonly pageSizeOptions = signal<number[]>([
  10,
  25,
  50
]);
```

El componente padre debe asegurarse de que las opciones sean compatibles con las restricciones del backend.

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

3. **Estado sincronizado:** los valores de página y tamaño deben actualizarse con la respuesta del backend.

4. **Cambio de tamaño:** cuando se modifica `pageSize`, se recomienda volver a la primera página.

5. **Carga:** el padre debe actualizar `loading` durante las peticiones para evitar interacciones simultáneas.

6. **Validación:** el backend sigue siendo responsable de validar los parámetros de paginación.

7. **Contenedor:** el componente debe colocarse dentro de un contenedor que permita ocupar el ancho disponible, evitando restricciones de anchura innecesarias.

---

**Resumen:** `SharedPaginationComponent` es un componente presentacional reutilizable. Centraliza la interfaz y la interacción de paginación, mientras que cada componente padre conserva el control sobre los datos, las peticiones y el estado de la paginación.
