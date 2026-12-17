# Confirm Dialog – Sistema global de confirmaciones

## Índice

1. [Introducción](#1-introducción)
2. [Arquitectura](#2-arquitectura)
3. [Estructura de archivos](#3-estructura-de-archivos)
4. [Funcionamiento](#4-funcionamiento)
5. [Integración con ModalComponent](#5-integración-con-modalcomponent)
6. [ConfirmDialogService](#6-confirmdialogservice)
7. [ConfirmDialogComponent](#7-confirmdialogcomponent)
8. [Integración global en la aplicación](#8-integración-global-en-la-aplicación)
9. [Uso desde otros componentes](#9-uso-desde-otros-componentes)
  - [Ejemplo: eliminar un registro](#91-ejemplo-eliminar-un-registro)
  - [Ejemplo: crear un registro](#92-ejemplo-crear-un-registro)
10. [Sistema de traducciones](#10-sistema-de-traducciones)
11. [Ventajas de la arquitectura](#11-ventajas-de-la-arquitectura)

---

## 1. Introducción

El sistema `ConfirmDialog` proporciona un mecanismo centralizado y reutilizable para solicitar confirmación al usuario antes de ejecutar acciones importantes dentro de la aplicación.

Algunos ejemplos de utilización son:

- Eliminar usuarios, permisos o roles.
- Crear nuevos registros.
- Cancelar operaciones.
- Descartar cambios.
- Ejecutar acciones que requieren confirmación explícita.

En lugar de implementar un modal diferente en cada componente, se utiliza un único diálogo global gestionado mediante un servicio.

La comunicación se realiza mediante `Promise<boolean>`, permitiendo esperar la decisión del usuario de forma asíncrona.

**Ejemplo de utilización:**

```typescript
const confirmed = await this.confirmDialogService.confirm({
  title: 'Eliminar registro',
  message: '¿Estás seguro de que deseas eliminar este registro?',
  confirmLabel: 'Eliminar',
  confirmVariant: 'danger'
});

if (!confirmed) {
  return;
}

// Ejecutar la operación.
```

El componente que solicita la confirmación no necesita conocer la implementación interna del modal.

---

## 2. Arquitectura

El sistema se divide en cuatro elementos principales:

| Elemento | Responsabilidad |
|---|---|
| `ModalComponent` | Proporciona la estructura visual y gestiona la apertura y el cierre mediante Flowbite. |
| `ConfirmDialogComponent` | Presenta el contenido de confirmación y recoge la interacción del usuario. |
| `ConfirmDialogService` | Gestiona el estado del diálogo y resuelve la promesa con el resultado. |
| `ConfirmDialogConfig` | Define los parámetros necesarios para configurar la confirmación. |

### Diagrama de arquitectura

```mermaid
flowchart TD
    A["Componente funcional<br/>FunctionalRoleComponent"]
    B["ConfirmDialogService"]
    C["ConfirmDialogComponent"]
    D["ModalComponent"]
    E["Flowbite Modal"]

    A -->|"confirm(config)"| B
    B -->|"Actualiza signal"| C
    C -->|"open() / close()"| D
    D --> E

    E -->|"Confirmar / Cancelar"| C
    C -->|"accept() / cancel()"| B
    B -->|"Promise<boolean>"| A
```

### Responsabilidades

**Componente funcional**

Solicita una confirmación indicando el título, mensaje y acciones disponibles.

**ConfirmDialogService**

Mantiene el estado de la confirmación activa y devuelve el resultado al componente solicitante.

**ConfirmDialogComponent**

Representa visualmente la confirmación y utiliza el modal genérico existente.

**ModalComponent**

Se encarga exclusivamente de la infraestructura visual del modal.

---

## 3. Estructura de archivos

La organización propuesta es:

```text
src/
└── app/
    └── shared/
        ├── components/
        │   ├── modal/
        │   │   ├── modal.component.ts
        │   │   ├── modal.component.html
        │   │   └── modal.component.css
        │   │
        │   └── confirm-dialog/
        │       ├── confirm-dialog.component.ts
        │       ├── confirm-dialog.component.html
        │       └── confirm-dialog.component.css
        │
        ├── models/
        │   └── confirm-dialog.model.ts
        │
        └── servicies/
            └── confirm-dialog/
                └── confirm-dialog.service.ts
```

---

## 4. Funcionamiento

El sistema utiliza una señal reactiva para almacenar la configuración del diálogo y una promesa para devolver la decisión del usuario.

### Flujo de ejecución

1. Un componente solicita una confirmación mediante `confirm()`.
2. El servicio almacena la configuración recibida.
3. El `ConfirmDialogComponent` detecta el cambio de la señal.
4. Se abre el `ModalComponent`.
5. El usuario confirma o cancela.
6. El servicio resuelve la promesa con el resultado correspondiente.
7. El componente solicitante continúa su ejecución.

### Resultado de la confirmación

| Acción del usuario | Resultado |
|---|---|
| Confirmar | `true` |
| Cancelar | `false` |
| Cerrar el modal | `false` |
| Pulsar Escape | `false` |
| Cerrar mediante backdrop | `false`, si está habilitado |

### Diagrama del flujo

```mermaid
flowchart TD
    A["Solicitar confirmación"]
    B["Abrir diálogo"]
    C{"Decisión del usuario"}
    D["Confirmar"]
    E["Cancelar"]
    F["Promise: true"]
    G["Promise: false"]
    H["Ejecutar operación"]
    I["Cancelar operación"]

    A --> B
    B --> C
    C --> D
    C --> E
    D --> F
    E --> G
    F --> H
    G --> I
```

---

## 5. Integración con ModalComponent

El sistema reutiliza el componente genérico `ModalComponent` existente.

Este componente es independiente del sistema de confirmaciones y puede utilizarse para mostrar formularios, detalles u otros contenidos mediante `ng-content`.

Sus principales responsabilidades son:

- Inicializar el modal de Flowbite.
- Gestionar su apertura mediante `open()`.
- Gestionar su cierre mediante `close()`.
- Recuperar el foco del elemento anterior al cierre.
- Emitir el evento `closed` cuando se cierra.

### API pública

```typescript
readonly id = input.required<string>();
readonly title = input<string>('');

readonly closed = output<void>();

open(): void;
close(): void;
```

### Utilización desde ConfirmDialogComponent

```html
<shared-modal
  #modal
  id="global-confirm-dialog"
  [title]="confirmDialogService.dialog()?.title ?? ''"
  (closed)="onModalClosed()"
>
  <!-- Contenido de confirmación -->
</shared-modal>
```

El contenido se proyecta mediante `ng-content`, permitiendo que `ConfirmDialogComponent` defina sus propios mensajes y botones.

**Importante:** los cierres externos de Flowbite, como Escape o backdrop, deben sincronizarse con el evento `closed` para garantizar que el servicio siempre resuelva la promesa pendiente.

---

## 6. ConfirmDialogService

El servicio constituye el núcleo del sistema.

Se declara con `providedIn: 'root'`, por lo que existe una única instancia compartida en toda la aplicación.

### Estado

```typescript
readonly dialog = signal<ConfirmDialogConfig | null>(null);
```

La señal contiene:

- `null`: no existe ninguna confirmación activa.
- `ConfirmDialogConfig`: existe una confirmación pendiente de respuesta.

### Método confirm()

```typescript
confirm(config: ConfirmDialogConfig): Promise<boolean>
```

Solicita una confirmación y devuelve una promesa.

La promesa permanece pendiente hasta que el usuario confirma o cancela.

### Métodos accept() y cancel()

```typescript
accept(): void;
cancel(): void;
```

Ambos métodos delegan en un mecanismo privado que:

1. Recupera la función encargada de resolver la promesa.
2. Limpia la referencia pendiente.
3. Restablece el estado del diálogo.
4. Resuelve la promesa con el resultado correspondiente.

### Ejemplo de resultado

```typescript
const result = await this.confirmDialogService.confirm(config);

console.log(result); // true o false
```

---

## 7. ConfirmDialogComponent

Es el componente visual especializado en mostrar confirmaciones.

Su función es sincronizar el estado del servicio con el modal genérico.

### Contenido visual

El componente presenta:

- Icono representativo de la acción.
- Título configurable.
- Mensaje configurable.
- Botón de cancelación.
- Botón de confirmación.

### Variantes del botón

| Variante | Utilización |
|---|---|
| `primary` | Confirmaciones normales. |
| `danger` | Eliminaciones y operaciones destructivas. |

### Configuración de ejemplo

```typescript
{
  title: 'Eliminar usuario',
  message: '¿Estás seguro de que deseas eliminar este usuario?',
  confirmLabel: 'Eliminar',
  cancelLabel: 'Cancelar',
  confirmVariant: 'danger'
}
```

El componente utiliza las clases globales del sistema de botones y los tokens del sistema de temas, por lo que se adapta automáticamente a Light/Dark y a las paletas disponibles.

---

## 8. Integración global en la aplicación

El diálogo debe declararse una sola vez en el componente raíz de la aplicación.

Por ejemplo, en `app.component.html`:

```html
<router-outlet />

<shared-confirm-dialog />
```

Si utilizas componentes standalone, importa `ConfirmDialogComponent` en el componente raíz.

No es necesario importar ni declarar el diálogo en cada página o listado.

A partir de este momento, cualquier componente que inyecte `ConfirmDialogService` podrá solicitar confirmaciones.

---

## 9. Uso desde otros componentes

Para utilizar el sistema únicamente es necesario inyectar el servicio y ejecutar su método `confirm()`.

### 9.1. Ejemplo: eliminar un registro

Supongamos que queremos eliminar un rol funcional.

#### Botón HTML

```html
<button
  type="button"
  class="btn btn-ghost btn-sm btn-square rounded-lg
         text-muted hover:bg-neutral-tertiary hover:text-danger"
  [attr.aria-label]="'common.actions.delete' | translate"
  [title]="'common.actions.delete' | translate"
  (click)="onDelete(role.id)"
>
  <i
    [class]="ICON_SOLID.TRASH"
    aria-hidden="true"
  ></i>
</button>
```

#### TypeScript

```typescript
private readonly confirmDialogService =
  inject(ConfirmDialogService);

/**
 * Solicita confirmación antes de eliminar un rol funcional.
 *
 * @param id Identificador del rol funcional.
 */
async onDelete(id: string): Promise<void> {

  const confirmed = await this.confirmDialogService.confirm({
    title: 'functionalRole.confirm.delete.title',
    message: 'functionalRole.confirm.delete.message',
    confirmLabel: 'common.actions.delete',
    cancelLabel: 'common.actions.cancel',
    confirmVariant: 'danger'
  });

  if (!confirmed) {
    return;
  }

  this.functionalRoleService.delete(id);
}
```

En este ejemplo, los valores enviados son claves de traducción, no textos literales.

El componente global será responsable de traducirlos.

---

### 9.2. Ejemplo: crear un registro

También podemos utilizar el mismo sistema antes de crear un registro.

Por ejemplo, cuando el usuario pulsa el botón de guardar de un formulario.

#### Botón HTML

```html
<button
  type="button"
  class="button button-primary button-md"
  (click)="onCreate()"
>
  <i
    [class]="ICON_SOLID.PLUS"
    aria-hidden="true"
  ></i>

  {{ 'common.actions.create' | translate }}
</button>
```

#### TypeScript

```typescript
private readonly confirmDialogService =
  inject(ConfirmDialogService);

/**
 * Solicita confirmación antes de crear un registro.
 */
async onCreate(): Promise<void> {

  const confirmed = await this.confirmDialogService.confirm({
    title: 'functionalRole.confirm.create.title',
    message: 'functionalRole.confirm.create.message',
    confirmLabel: 'common.actions.create',
    cancelLabel: 'common.actions.cancel',
    confirmVariant: 'primary'
  });

  if (!confirmed) {
    return;
  }

  this.createFunctionalRole();
}

/**
 * Ejecuta la creación del rol funcional.
 */
private createFunctionalRole(): void {

  // Ejecutar la operación de creación.
}
```

El comportamiento es idéntico al de una eliminación.

La única diferencia está en la configuración enviada al servicio.

---

## 10. Sistema de traducciones

El sistema de confirmaciones debe integrarse con el mecanismo de internacionalización de la aplicación.

Se recomienda utilizar claves de traducción en lugar de textos escritos directamente en los componentes funcionales.

### Funcionamiento

1. El componente solicitante envía claves de traducción.
2. El servicio almacena esas claves.
3. El componente global obtiene la configuración.
4. Se traducen el título, el mensaje y los textos de los botones.
5. Se muestra el contenido en el idioma seleccionado.

**Importante:** si el usuario puede cambiar el idioma mientras el diálogo está abierto, es preferible utilizar el pipe `translate` directamente en la plantilla, en lugar de traducir previamente los textos en el servicio.

### Modificación de la plantilla

En `confirm-dialog.component.html`:

```html
<shared-modal
  #modal
  id="global-confirm-dialog"
  [title]="
    confirmDialogService.dialog()?.title ?? ''
    | translate
  "
  (closed)="onModalClosed()"
>

  @if (confirmDialogService.dialog(); as config) {

    <div class="flex flex-col gap-5">

      <!-- Confirmation message -->
      <div class="flex items-start gap-3">

        <div
          class="flex size-11 shrink-0 items-center justify-center
                 rounded-full bg-danger/10 text-danger"
          aria-hidden="true"
        >
          <i class="fa-solid fa-triangle-exclamation text-xl"></i>
        </div>

        <p class="pt-1 text-sm leading-6 text-body">
          {{ config.message | translate }}
        </p>

      </div>

      <!-- Actions -->
      <div
        class="flex flex-col-reverse gap-2
               border-t border-default pt-4
               sm:flex-row sm:justify-end"
      >

        <button
          type="button"
          class="button button-secondary button-md w-full sm:w-auto"
          (click)="cancel()"
        >
          {{ config.cancelLabel | translate }}
        </button>

        <button
          type="button"
          class="button button-md w-full sm:w-auto"
          [class.button-danger]="config.confirmVariant === 'danger'"
          [class.button-primary]="config.confirmVariant === 'primary'"
          (click)="accept()"
        >
          {{ config.confirmLabel | translate }}
        </button>

      </div>

    </div>

  }

</shared-modal>
```

### Ejemplo de traducciones en español

En `es_ES.json`:

```json
{
  "common": {
    "actions": {
      "create": "Crear",
      "delete": "Eliminar",
      "cancel": "Cancelar",
      "confirm": "Confirmar"
    }
  },
  "functionalRole": {
    "confirm": {
      "delete": {
        "title": "Eliminar rol funcional",
        "message": "¿Estás seguro de que deseas eliminar este rol funcional? Esta acción no se puede deshacer."
      },
      "create": {
        "title": "Crear rol funcional",
        "message": "¿Deseas crear este nuevo rol funcional?"
      }
    }
  }
}
```

### Ejemplo de traducciones en inglés

En `en_US.json`:

```json
{
  "common": {
    "actions": {
      "create": "Create",
      "delete": "Delete",
      "cancel": "Cancel",
      "confirm": "Confirm"
    }
  },
  "functionalRole": {
    "confirm": {
      "delete": {
        "title": "Delete functional role",
        "message": "Are you sure you want to delete this functional role? This action cannot be undone."
      },
      "create": {
        "title": "Create functional role",
        "message": "Do you want to create this new functional role?"
      }
    }
  }
}
```

De esta forma, los componentes funcionales no necesitan conocer el idioma activo ni gestionar traducciones manualmente.

---

## 11. Ventajas de la arquitectura

La implementación proporciona las siguientes ventajas:

| Ventaja | Descripción |
|---|---|
| Reutilización | Un único diálogo para toda la aplicación. |
| Centralización | La lógica de confirmación está en un único servicio. |
| Desacoplamiento | Los componentes funcionales no conocen Flowbite ni la implementación del modal. |
| Tipado | La configuración está definida mediante interfaces y tipos TypeScript. |
| Asincronía | `Promise<boolean>` permite esperar la decisión del usuario. |
| Internacionalización | Los textos se gestionan mediante claves de traducción. |
| Consistencia visual | Todos los diálogos utilizan el mismo diseño. |
| Mantenimiento | Los cambios visuales o funcionales se realizan en un único lugar. |

### Consideraciones técnicas

- Debe existir una única instancia global del diálogo.
- Una confirmación pendiente debe resolverse siempre con `true` o `false`.
- El cierre mediante Escape, backdrop o botón de cerrar debe cancelar la operación.
- No se debe ejecutar la operación original si el resultado es `false`.
- Si se solicita una segunda confirmación mientras existe otra pendiente, debe resolverse la anterior como cancelada.
- Para evitar dobles envíos, conviene incorporar un estado de procesamiento (`loading`) si se necesitan operaciones asíncronas dentro del diálogo.

---

**Conclusión**

`ConfirmDialog` proporciona una infraestructura común para gestionar confirmaciones en toda la aplicación.

Su integración con `ModalComponent` permite aprovechar la implementación visual existente, mientras que `ConfirmDialogService` centraliza el estado y la comunicación con los componentes funcionales.

La API pública queda reducida a una única llamada:

```typescript
const confirmed = await this.confirmDialogService.confirm({
  title: 'functionalRole.confirm.delete.title',
  message: 'functionalRole.confirm.delete.message',
  confirmLabel: 'common.actions.delete',
  cancelLabel: 'common.actions.cancel',
  confirmVariant: 'danger'
});
```

Esto permite incorporar confirmaciones en nuevas funcionalidades sin volver a implementar la estructura, los botones ni la lógica de apertura y cierre del modal.
