# Theme Service

## Índice

1. [Descripción](#1-descripción)
2. [Estructura de estilos](#2-estructura-de-estilos)
3. [Sistema de temas](#3-sistema-de-temas)
  - [3.1. Organización de los estilos](#31-organización-de-los-estilos)
  - [3.2. Tokens semánticos](#32-tokens-semánticos)
  - [3.3. Uso de los temas](#33-uso-de-los-temas)
4. [Ubicación del servicio](#4-ubicación-del-servicio)
5. [Funcionamiento](#5-funcionamiento)
  - [5.1. Inicialización](#51-inicialización)
  - [5.2. Persistencia](#52-persistencia)
  - [5.3. Sincronización con Tailwind CSS y DaisyUI](#53-sincronización-con-tailwind-css-y-daisyui)
6. [API del servicio](#6-api-del-servicio)
7. [Ejemplo de uso](#7-ejemplo-de-uso)
  - [7.1. Integración en un componente](#71-integración-en-un-componente)
  - [7.2. Botón de cambio de tema](#72-botón-de-cambio-de-tema)
  - [7.3. Consulta del tema desde otros componentes](#73-consulta-del-tema-desde-otros-componentes)
8. [Uso con Tailwind CSS y DaisyUI](#8-uso-con-tailwind-css-y-daisyui)
9. [Inicialización global](#9-inicialización-global)
10. [Consideraciones técnicas](#10-consideraciones-técnicas)
11. [Resumen](#11-resumen)

---

## 1. Descripción

El servicio `ThemeService` centraliza la gestión del tema visual de la aplicación, permitiendo alternar entre el modo claro (*light*) y el modo oscuro (*dark*).

Su implementación utiliza **Angular Signals** para mantener un estado reactivo y sincronizado con los componentes de la aplicación.

Además, integra Tailwind CSS y DaisyUI para aplicar los estilos correspondientes y permite conservar la preferencia del usuario entre sesiones mediante `localStorage`.

### Características principales

- Alternancia entre tema claro y oscuro.
- Detección automática de la preferencia visual del sistema operativo.
- Persistencia de la selección del usuario mediante `localStorage`.
- Actualización reactiva mediante Angular Signals.
- Sincronización de la clase `dark` de Tailwind CSS.
- Sincronización del atributo `data-theme` de DaisyUI.
- Actualización automática cuando cambia la preferencia del sistema, siempre que el usuario no haya establecido una preferencia manual.
- Compatibilidad con entornos donde `localStorage` no esté disponible.

## 2. Estructura de estilos

La aplicación centraliza sus estilos globales en una carpeta `styles`, separando las responsabilidades por tipo de elemento y comportamiento visual.

```text
styles/
├── base.css
├── buttons.css
├── modals.css
├── theme.css
└── tooltip.css
```

| Archivo | Responsabilidad |
|---|---|
| `base.css` | Estilos base globales y elementos HTML comunes. |
| `buttons.css` | Estilos compartidos de botones. |
| `modals.css` | Estilos y estructura visual de los modales. |
| `theme.css` | Definición y configuración del sistema de temas y sus variables. |
| `tooltip.css` | Estilos compartidos de los tooltips. |

Esta organización permite separar la definición del sistema visual de los estilos específicos de cada componente.

### 2.1. `base.css`

Define los estilos generales de la aplicación mediante la capa `base` de Tailwind CSS.

Por ejemplo:

```css
@layer base {
  body {
    @apply min-h-screen
    bg-neutral-secondary
    text-heading
    antialiased;
  }

  h1 {
    @apply text-2xl font-bold tracking-tight text-heading;
  }

  h2 {
    @apply text-lg font-semibold text-heading;
  }

  input,
  select,
  textarea {
    @apply rounded-lg
    border border-default
    bg-neutral-primary
    px-3 py-2
    text-body
    outline-none
    transition-colors
    focus:border-brand
    focus:ring-2
    focus:ring-brand-medium;
  }

  input::placeholder,
  textarea::placeholder {
    @apply text-muted;
  }

  .form-error {
    @apply mt-1 text-sm text-danger;
  }
}
```

Los elementos HTML utilizan clases semánticas para adaptarse automáticamente al tema activo.

Por ejemplo, `bg-neutral-secondary` permite que el fondo del documento cambie según el tema sin necesidad de definir estilos independientes para cada modo.

### 2.2. Estilos de componentes

Los estilos compartidos de botones, modales y tooltips se organizan en sus respectivos archivos.

Por ejemplo, `modals.css` utiliza las mismas variables semánticas:

```css
@layer components {
  .modal-content {
    @apply relative
    max-h-[96vh]
    overflow-y-auto
    rounded-2xl
    border border-default
    bg-neutral-primary
    p-4 sm:p-6 lg:p-8
    text-heading
    shadow-2xl;
  }

  .modal-header {
    @apply flex items-center justify-between
    border-b border-default
    pb-4;
  }

  .modal-title {
    @apply text-lg font-semibold text-heading;
  }

  .modal-close {
    @apply inline-flex size-9
    items-center justify-center
    rounded-lg
    text-body
    transition-colors
    hover:bg-neutral-tertiary
    hover:text-heading
    focus:outline-none
    focus:ring-2
    focus:ring-brand-medium;
  }

  .modal-body {
    @apply space-y-5 py-5;
  }

  .modal-footer {
    @apply flex flex-wrap justify-end gap-3
    border-t border-default
    pt-4;
  }
}
```

De esta forma, los componentes compartidos conservan una apariencia coherente independientemente del tema seleccionado.

## 3. Sistema de temas

La aplicación utiliza un sistema de diseño basado en **tokens semánticos**, evitando asociar directamente los componentes a colores concretos.

Estos tokens representan una intención visual y permiten que los colores reales cambien según el tema activo.

### 3.1. Organización de los estilos

El archivo `theme.css` centraliza la configuración visual de los temas.

Su responsabilidad es definir los valores asociados a cada modo y permitir que las clases semánticas utilizadas por Tailwind CSS y los componentes compartidos consuman esos valores.

El sistema contempla dos temas:

| Tema | Descripción |
|---|---|
| `light` | Apariencia clara de la aplicación. |
| `dark` | Apariencia oscura de la aplicación. |

La activación del tema se realiza mediante el servicio `ThemeService`, que sincroniza el documento HTML con Tailwind CSS y DaisyUI.

### 3.2. Tokens semánticos

Los componentes utilizan nombres semánticos en lugar de colores específicos.

| Token | Responsabilidad |
|---|---|
| `neutral-primary` | Fondo principal de superficies y elementos. |
| `neutral-secondary` | Fondo secundario de la interfaz. |
| `neutral-tertiary` | Fondo de elementos secundarios o estados interactivos. |
| `brand` | Color principal de identidad de la aplicación. |
| `brand-medium` | Variante intermedia de marca para bordes y estados de interacción. |
| `heading` | Color del texto de títulos y encabezados. |
| `body` | Color del texto principal. |
| `muted` | Color del texto secundario o de menor relevancia. |
| `default` | Color de bordes y separadores. |
| `danger` | Color semántico para errores y acciones destructivas. |

Los nombres anteriores representan las clases utilizadas por el proyecto. Sus valores concretos se definen en la configuración de temas.

### 3.3. Uso de los temas

Los componentes deben utilizar los tokens semánticos para mantener la coherencia visual.

**Ejemplo recomendado:**

```html
<div class="rounded-xl border border-default bg-neutral-primary p-4">
  <h2 class="text-heading">
    Configuración
  </h2>

  <p class="text-body">
    Preferencias de la aplicación.
  </p>

  <span class="text-muted">
    Última actualización.
  </span>
</div>
```

**Ejemplo que se debe evitar:**

```html
<div class="rounded-xl border border-gray-200 bg-white p-4">
  <h2 class="text-gray-900">
    Configuración
  </h2>

  <p class="text-gray-600">
    Preferencias de la aplicación.
  </p>
</div>
```

El segundo ejemplo utiliza colores concretos que no se adaptan automáticamente al sistema de temas.

**Regla de implementación:** siempre que exista un token semántico equivalente, debe utilizarse antes que un color fijo de Tailwind CSS.

## 4. Ubicación del servicio

El servicio se encuentra en:

```text
shared/
└── servicies/
    └── theme-service/
        └── theme.service.ts
```

## 5. Funcionamiento

El servicio mantiene un único estado global que representa el tema activo.

Los temas disponibles son:

| Tema | Descripción |
|---|---|
| `light` | Tema claro. |
| `dark` | Tema oscuro. |

El estado se gestiona mediante un `signal` privado y se expone mediante propiedades de solo lectura.

```typescript
private readonly _theme = signal<Theme>('light');

readonly theme = this._theme.asReadonly();

readonly isDark = computed(() => this._theme() === 'dark');
```

### 5.1. Inicialización

Al inicializarse el servicio, se determina qué tema debe utilizarse siguiendo este orden:

1. Consultar si existe una preferencia guardada en `localStorage`.
2. Si existe, utilizar el tema almacenado.
3. Si no existe, consultar la preferencia del sistema operativo.
4. Aplicar el tema resultante a la aplicación.
5. Registrar un listener para detectar cambios posteriores en la preferencia del sistema.

La preferencia del sistema se obtiene mediante:

```typescript
window.matchMedia('(prefers-color-scheme: dark)');
```

### 5.2. Persistencia

La preferencia manual se almacena utilizando la siguiente clave:

```typescript
private readonly STORAGE_KEY = 'app-theme';
```

Los valores almacenados son:

```text
app-theme = light
app-theme = dark
```

Si el usuario cambia manualmente el tema, la selección se guarda para futuras sesiones.

### 5.3. Sincronización con Tailwind CSS y DaisyUI

El servicio modifica el elemento raíz del documento HTML (`html`).

Para el tema oscuro:

```html
<html class="dark" data-theme="dark">
```

Para el tema claro:

```html
<html data-theme="light">
```

De esta forma:

- Tailwind CSS utiliza la clase `dark` para activar las variantes de estilos oscuros.
- DaisyUI utiliza `data-theme` para aplicar las variables y estilos correspondientes al tema seleccionado.
- Los tokens semánticos definidos por el proyecto permiten mantener la coherencia visual de los componentes.

## 6. API del servicio

El servicio proporciona los siguientes métodos y propiedades:

| Propiedad / Método | Descripción |
|---|---|
| `theme()` | Devuelve el tema actualmente activo. |
| `isDark()` | Indica si el tema oscuro está activo. |
| `toggleTheme()` | Alterna entre los temas claro y oscuro. |
| `setTheme(theme)` | Establece un tema específico y guarda la selección. |
| `useSystemTheme()` | Elimina la preferencia manual y recupera el tema del sistema operativo. |

### 6.1. Consultar el tema actual

```typescript
themeService.theme();
```

Devuelve `light` o `dark`.

### 6.2. Comprobar si está activo el tema oscuro

```typescript
themeService.isDark();
```

Devuelve un valor booleano.

### 6.3. Alternar el tema

```typescript
themeService.toggleTheme();
```

Cambia automáticamente entre el tema claro y oscuro, actualizando el documento y guardando la preferencia.

### 6.4. Establecer un tema específico

```typescript
themeService.setTheme('dark');
```

También permite establecer el tema claro:

```typescript
themeService.setTheme('light');
```

### 6.5. Recuperar la preferencia del sistema

```typescript
themeService.useSystemTheme();
```

Elimina la preferencia almacenada y aplica nuevamente la configuración del sistema operativo.

A partir de ese momento, los cambios en la preferencia del sistema se aplicarán automáticamente.

## 7. Ejemplo de uso

### 7.1. Integración en un componente

El servicio puede inyectarse en cualquier componente de la aplicación.

Por ejemplo, en `AppHeaderComponent`:

```typescript
import { Component, inject, input, output } from '@angular/core';
import { ThemeService } from '@shared/servicies/theme-services/theme.services';

/**
 * Cabecera global de la aplicación.
 *
 * Permite gestionar las acciones generales de navegación
 * y la configuración visual de la aplicación.
 *
 * @author Andrés Ruiz Peñuela
 * @since 1.0.0
 */
@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './app-header.component.html'
})
export class AppHeaderComponent {

  /** Servicio encargado de gestionar el tema visual. */
  protected readonly themeService = inject(ThemeService);

  /** Estado de expansión del sidebar de escritorio. */
  readonly sidebarExpanded = input<boolean>(true);

  /** Evento para alternar el sidebar de escritorio. */
  readonly toggleSidebar = output<void>();

  /** Evento para alternar el sidebar móvil. */
  readonly toggleMobileSidebar = output<void>();
}
```

### 7.2. Botón de cambio de tema

En la plantilla HTML del componente:

```html
<button
  type="button"
  class="inline-flex size-10 items-center justify-center
         rounded-xl text-body transition-colors
         hover:bg-neutral-secondary"
  (click)="themeService.toggleTheme()"
  [attr.aria-label]="
    themeService.isDark()
      ? 'Activar tema claro'
      : 'Activar tema oscuro'
  "
  [attr.title]="
    themeService.isDark()
      ? 'Cambiar a modo claro'
      : 'Cambiar a modo oscuro'
  "
>
  @if (themeService.isDark()) {
    <i class="fa-solid fa-sun text-lg" aria-hidden="true"></i>
  } @else {
    <i class="fa-solid fa-moon text-lg" aria-hidden="true"></i>
  }
</button>
```

El icono cambia automáticamente según el tema activo:

| Tema activo | Icono mostrado | Acción |
|---|---|---|
| `light` | Luna | Activar tema oscuro. |
| `dark` | Sol | Activar tema claro. |

### 7.3. Consulta del tema desde otros componentes

También es posible consultar el estado del tema desde cualquier otro componente.

```typescript
import { Component, inject } from '@angular/core';
import { ThemeService } from '@shared/servicies/theme-services/theme.services';

@Component({
  selector: 'app-example',
  standalone: true,
  templateUrl: './example.component.html'
})
export class ExampleComponent {

  protected readonly themeService = inject(ThemeService);
}
```

En la plantilla:

```html
@if (themeService.isDark()) {
  <p>El tema oscuro está activo.</p>
} @else {
  <p>El tema claro está activo.</p>
}
```

## 8. Uso con Tailwind CSS y DaisyUI

Una vez aplicado el tema, los componentes pueden utilizar las clases correspondientes para adaptar su presentación.

### 8.1. Ejemplo con Tailwind CSS

```html
<div class="bg-white text-gray-900 dark:bg-gray-900 dark:text-white">
  <h2 class="text-lg font-semibold">
    Configuración de la aplicación
  </h2>

  <p>
    Este contenido cambia según el tema activo.
  </p>
</div>
```

Aunque este ejemplo muestra el funcionamiento de la variante `dark`, en el proyecto se recomienda utilizar los tokens semánticos definidos en `theme.css`.

### 8.2. Ejemplo con DaisyUI

```html
<div class="card bg-base-100 text-base-content shadow">
  <div class="card-body">
    <h2 class="card-title">
      Preferencias
    </h2>

    <p>
      Los colores se adaptan automáticamente al tema activo.
    </p>
  </div>
</div>
```

DaisyUI adapta sus componentes según el valor del atributo `data-theme`.

### 8.3. Integración con el sistema de diseño

Para los componentes propios de la aplicación, se recomienda utilizar las clases semánticas existentes:

```html
<div class="rounded-xl border border-default bg-neutral-primary p-5">
  <h2 class="mb-2 text-heading">
    Información del usuario
  </h2>

  <p class="text-body">
    Datos generales de la cuenta.
  </p>

  <span class="text-muted">
    Información adicional.
  </span>

  <button class="btn bg-brand text-white hover:opacity-90">
    Guardar cambios
  </button>
</div>
```

De esta manera, los componentes utilizan el sistema visual común y no necesitan conocer qué colores corresponden a cada tema.

## 9. Inicialización global

El servicio debe inicializarse al arrancar la aplicación para aplicar la preferencia guardada antes de que el usuario interactúe con la interfaz.

Una forma sencilla de garantizarlo es inyectarlo en `AppComponent`:

```typescript
import { Component, inject } from '@angular/core';
import { ThemeService } from '@shared/servicies/theme-services/theme.services';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html'
})
export class AppComponent {

  constructor() {
    inject(ThemeService);
  }
}
```

Al ser un servicio proporcionado mediante `providedIn: 'root'`, existe una única instancia compartida por toda la aplicación.

## 10. Consideraciones técnicas

- No es necesario crear una instancia del servicio por componente.
- La cabecera global (`AppHeaderComponent`) es responsable de ofrecer la interacción para cambiar el tema.
- El servicio es el único responsable de gestionar el estado y aplicar los cambios visuales.
- La preferencia manual tiene prioridad sobre la preferencia del sistema operativo.
- Si no existe una preferencia manual, el servicio escucha los cambios de tema del sistema.
- La clase `dark` y el atributo `data-theme` deben mantenerse sincronizados.
- Los estilos compartidos deben utilizar los tokens semánticos definidos por el proyecto.
- Se debe evitar utilizar colores fijos cuando exista una variable semántica equivalente.
- El servicio utiliza `DestroyRef` para liberar el listener de cambios de preferencia del sistema cuando corresponda.
- La persistencia es independiente del estado reactivo: si `localStorage` no está disponible, el cambio visual sigue funcionando.
- Si se utiliza renderizado del lado del servidor (SSR), debe evitarse acceder a APIs del navegador fuera de las comprobaciones correspondientes.

## 11. Resumen

`ThemeService` proporciona un punto centralizado para gestionar el tema visual de la aplicación.

Su integración mediante Angular Signals permite que los componentes reaccionen automáticamente a los cambios, mientras que Tailwind CSS y DaisyUI se encargan de adaptar la presentación visual.

La separación de responsabilidades permite mantener la gestión del tema independiente de los componentes de navegación y de las cabeceras específicas de cada módulo.

El sistema de tokens semánticos definido en `theme.css` y utilizado en los estilos globales (`base.css`, `buttons.css`, `modals.css` y `tooltip.css`) garantiza que la interfaz mantenga una apariencia coherente y adaptable en ambos modos.
