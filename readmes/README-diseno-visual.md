# Guía de diseño visual del proyecto

> **Objetivo:** que todas las pantallas, formularios, listados, árboles
> ACL, modales y componentes nuevos mantengan una identidad visual
> coherente, responsive y compatible con los modos claro y oscuro.

Esta guía establece el patrón que debemos seguir al crear o modificar
interfaces Angular.

------------------------------------------------------------------------

## 1. Principios generales

1.  **Una única fuente de verdad para los colores:** las variables CSS
    del tema.
2.  **Tailwind CSS 4 para la composición:** distribución, espaciado,
    tamaños, responsive y estados visuales.
3.  **DaisyUI para componentes cuando aporte valor:** `btn`, `input`,
    `select`, `textarea`, `checkbox`, `badge`, etc.
4.  **Componentes compartidos antes que duplicación:** reutilizar
    `shared-button`, `shared-label-form`, `shared-modal`,
    `shared-spinner`, etc.
5.  **Angular moderno:** mantener componentes standalone, signals y
    control flow (`@if`, `@for`, `@defer`).
6.  **Responsive desde el principio:** diseñar primero para móvil y
    ampliar con `sm:`, `md:`, `lg:`.
7.  **No mezclar diseño con lógica:** al mejorar una pantalla, no
    modificar formularios, validaciones, eventos ni reglas de negocio si
    no es necesario.

------------------------------------------------------------------------

## 2. Sistema de tema: colores semánticos

El proyecto utiliza tokens semánticos. Las clases Tailwind se generan a
partir de las variables declaradas en `@theme inline`.

### 2.1. Tokens disponibles

  ------------------------------------------------------------------------
  Uso                     Clase Tailwind           Función
  ----------------------- ------------------------ -----------------------
  Fondo principal         `bg-neutral-primary`     Superficie principal de
                                                   página o tarjeta

  Fondo secundario        `bg-neutral-secondary`   Cabeceras, bloques
                                                   secundarios

  Fondo terciario         `bg-neutral-tertiary`    Elementos anidados,
                                                   iconos o superficies
                                                   destacadas

  Título                  `text-heading`           Títulos y texto
                                                   principal

  Texto normal            `text-body`              Descripciones y
                                                   contenido

  Texto secundario        `text-muted`             Ayudas, metadatos y
                                                   placeholders

  Borde                   `border-default`         Separadores y contornos

  Marca                   `text-brand`, `bg-brand` Acciones y elementos de
                                                   identidad

  Marca suave             `bg-brand/10`            Fondos suaves de iconos
                                                   o elementos
                                                   seleccionados

  Éxito                   `text-success`,          Confirmaciones
                          `bg-success/10`          

  Error                   `text-danger`,           Errores y validaciones
                          `bg-danger/10`           

  Advertencia             `text-warning`,          Avisos
                          `bg-warning/10`          
  ------------------------------------------------------------------------

También están disponibles `bg-brand-hover`, `bg-brand-active` y
`bg-brand-medium` cuando corresponda.

### 2.2. Regla fundamental

**Usar siempre los tokens semánticos y evitar colores fijos.**

``` html
<!-- Correcto -->
<div class="border border-default bg-neutral-primary text-heading">
  <h2 class="text-heading">Título</h2>
  <p class="text-body">Descripción</p>
  <span class="text-muted">Información secundaria</span>
</div>

<!-- Evitar -->
<div class="border border-slate-200 bg-white text-black dark:border-slate-700 dark:bg-slate-900 dark:text-white">
  ...
</div>
```

Evitar especialmente:

-   `text-white`, `text-black`.
-   `text-gray-*`, `text-slate-*`.
-   `bg-white`, `bg-black`, `bg-gray-*`, `bg-slate-*`.
-   `border-gray-*`, `border-slate-*`.
-   Duplicar cada clase con `dark:` cuando existe un token equivalente.

Una excepción válida es el texto de un botón de marca si el contraste
está definido expresamente por el tema del componente. No usar
`text-white` como solución general.

### 2.3. Estructura CSS del tema

Mantener las variables de tema en un único archivo global. El patrón
conceptual es:

``` css
@theme inline {
  --color-neutral-primary: var(--theme-neutral-primary);
  --color-neutral-secondary: var(--theme-neutral-secondary);
  --color-neutral-tertiary: var(--theme-neutral-tertiary);

  --color-heading: var(--theme-heading);
  --color-body: var(--theme-body);
  --color-muted: var(--theme-muted);

  --color-default: var(--theme-border);

  --color-brand: var(--theme-brand);
  --color-brand-hover: var(--theme-brand-hover);
  --color-brand-active: var(--theme-brand-active);
  --color-brand-medium: var(--theme-brand-medium);

  --color-success: var(--theme-success);
  --color-danger: var(--theme-danger);
  --color-warning: var(--theme-warning);
}

:root {
  color-scheme: light;

  --theme-neutral-primary: #ffffff;
  --theme-neutral-secondary: #f8fafc;
  --theme-neutral-tertiary: #f1f5f9;

  --theme-heading: #0f172a;
  --theme-body: #475569;
  --theme-muted: #94a3b8;

  --theme-border: #e2e8f0;

  --theme-brand: #4f46e5;
  --theme-brand-hover: #4338ca;
  --theme-brand-active: #3730a3;
  --theme-brand-medium: #c7d2fe;

  --theme-success: #059669;
  --theme-danger: #dc2626;
  --theme-warning: #d97706;
}

html.dark {
  color-scheme: dark;

  --theme-neutral-primary: #0f172a;
  --theme-neutral-secondary: #1e293b;
  --theme-neutral-tertiary: #334155;

  --theme-heading: #f1f5f9;
  --theme-body: #cbd5e1;
  --theme-muted: #94a3b8;

  --theme-border: #334155;

  --theme-brand: #818cf8;
  --theme-brand-hover: #6366f1;
  --theme-brand-active: #4f46e5;
  --theme-brand-medium: #3730a3;

  --theme-success: #34d399;
  --theme-danger: #f87171;
  --theme-warning: #fbbf24;
}
```

Este fragmento resume el contrato de tokens; conservar la configuración
completa que ya exista en el proyecto. No duplicar las declaraciones si
ya están definidas.

------------------------------------------------------------------------

## 3. Patrón de página

Las páginas de gestión deben compartir una estructura reconocible:

1.  Contenedor centrado y con ancho máximo.
2.  Cabecera con icono, título y descripción.
3.  Contenido dividido en tarjetas o secciones.
4.  Pie de acciones separado por un borde.
5.  Espaciado y adaptación responsive.

### Ejemplo base

``` html
<main class="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">

  <!-- Cabecera -->
  <header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex min-w-0 items-center gap-3">
      <div class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <i class="fa-solid fa-shield-halved text-lg"></i>
      </div>

      <div class="min-w-0">
        <h1 class="text-xl font-bold tracking-tight text-heading sm:text-2xl">
          Título de la página
        </h1>
        <p class="mt-1 text-sm text-body">
          Descripción breve de la funcionalidad.
        </p>
      </div>
    </div>

    <!-- Acción principal opcional -->
    <div class="flex flex-wrap items-center gap-2">
      <!-- shared-button -->
    </div>
  </header>

  <!-- Contenido -->
  <section class="rounded-2xl border border-default bg-neutral-primary shadow-sm">
    <div class="space-y-6 p-5 sm:p-8">
      <!-- Contenido de la página -->
    </div>
  </section>

</main>
```

No es obligatorio que todas las páginas tengan una única tarjeta
exterior. Para formularios largos se pueden utilizar varias secciones
dentro de la tarjeta principal.

------------------------------------------------------------------------

## 4. Patrón de formulario

### 4.1. Contenedor

``` html
<form
  [formGroup]="form"
  (ngSubmit)="onSubmit()"
  class="mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-default bg-neutral-primary shadow-sm"
>
  <!-- Cabecera -->
  <header class="border-b border-default bg-neutral-secondary/50 px-5 py-6 sm:px-8">
    <h1 class="text-xl font-bold text-heading sm:text-2xl">
      Título del formulario
    </h1>
    <p class="mt-2 text-sm text-body">
      Descripción del formulario.
    </p>
  </header>

  <!-- Campos -->
  <div class="space-y-8 p-5 sm:p-8">
    <!-- Secciones -->
  </div>

  <!-- Acciones -->
  <footer class="flex flex-col-reverse gap-3 border-t border-default bg-neutral-secondary/50 px-5 py-5 sm:flex-row sm:justify-end sm:px-8">
    <!-- Botones -->
  </footer>
</form>
```

### 4.2. Secciones

Cada sección debe tener un encabezado consistente. Si tiene sentido,
utilizar un icono dentro de un contenedor suave.

``` html
<section class="space-y-5">
  <div class="flex items-center gap-3">
    <div class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-tertiary text-body">
      <i class="fa-solid fa-sliders"></i>
    </div>

    <div>
      <h2 class="text-base font-semibold text-heading">
        Información general
      </h2>
      <p class="text-xs text-muted">
        Configura los datos principales.
      </p>
    </div>
  </div>

  <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
    <!-- Campos -->
  </div>
</section>
```

### 4.3. Campos de formulario

Priorizar los componentes compartidos de etiquetas. Aplicar las clases
de tema a los controles.

``` html
<shared-label-form
  title="form.field.name"
  description="form.field.name.description"
  [required]="true"
>
  <input
    id="name"
    type="text"
    formControlName="name"
    class="input input-bordered w-full border-default bg-neutral-primary text-heading placeholder:text-muted focus:border-brand focus:outline-brand"
    placeholder="Introduce un nombre"
  />
</shared-label-form>
```

Select:

``` html
<select
  formControlName="status"
  class="select select-bordered w-full border-default bg-neutral-primary text-heading focus:border-brand focus:outline-brand"
>
  <option value="" disabled>Selecciona una opción</option>
  <!-- Opciones -->
</select>
```

Textarea:

``` html
<textarea
  formControlName="description"
  rows="4"
  class="textarea textarea-bordered w-full border-default bg-neutral-primary text-heading placeholder:text-muted focus:border-brand focus:outline-brand"
></textarea>
```

Checkbox:

``` html
<input
  type="checkbox"
  class="checkbox checkbox-primary"
  formControlName="enabled"
/>
```

Comprobar que el color `primary` de DaisyUI está conectado al color de
marca del tema. Si no lo está, el checkbox puede tener un tono distinto
al resto de la aplicación.

### 4.4. Validaciones

Los errores deben ser visibles, concisos y consistentes:

``` html
@if (control.touched && control.hasError('required')) {
  <p class="mt-2 flex items-center gap-2 text-xs font-medium text-danger">
    <i class="fa-solid fa-circle-exclamation"></i>
    El campo es obligatorio.
  </p>
}
```

No mostrar errores antes de que corresponda según la estrategia de
validación del formulario.

------------------------------------------------------------------------

## 5. Botones y acciones

Usar `shared-button` como primera opción. No crear botones HTML
diferentes en cada pantalla si el componente compartido ya cubre la
necesidad.

### Distribución recomendada

-   Acción principal: guardar, crear, actualizar.
-   Acción secundaria: cancelar, volver.
-   Acción contextual: editar, eliminar, añadir.
-   Acciones destructivas: deben ser reconocibles y, cuando corresponda,
    pedir confirmación.

Ejemplo:

``` html
<footer class="flex flex-col-reverse gap-3 border-t border-default pt-5 sm:flex-row sm:justify-end">
  <shared-button
    type="button"
    label="btn.label.cancel"
    tooltip="btn.label.cancel"
    variant="secondary"
    (clicked)="onCancel()"
  />

  <shared-button
    type="submit"
    label="btn.label.save"
    tooltip="btn.label.save"
    variant="primary"
    [disabled]="form.invalid"
  />
</footer>
```

No asumir que las variantes `primary`, `secondary` o `ghost` tienen un
estilo concreto sin comprobar la implementación de `shared-button`.

------------------------------------------------------------------------

## 6. Tarjetas, tablas y estados vacíos

### Tarjeta

``` html
<section class="rounded-xl border border-default bg-neutral-primary p-5 shadow-sm">
  <h2 class="font-semibold text-heading">Título</h2>
  <p class="mt-2 text-sm text-body">Contenido de la tarjeta.</p>
</section>
```

### Tabla

``` html
<div class="overflow-hidden rounded-xl border border-default bg-neutral-primary">
  <div class="overflow-x-auto">
    <table class="w-full min-w-[600px] text-left text-sm">
      <thead class="bg-neutral-secondary">
        <tr class="border-b border-default text-xs font-semibold uppercase tracking-wide text-muted">
          <th class="px-5 py-4">Nombre</th>
          <th class="px-5 py-4">Descripción</th>
          <th class="px-5 py-4 text-right">Acciones</th>
        </tr>
      </thead>

      <tbody class="divide-y divide-default">
        <!-- Filas -->
      </tbody>
    </table>
  </div>
</div>
```

En móvil, las tablas anchas deben tener scroll horizontal o
transformarse en tarjetas si la experiencia lo requiere. No reducir el
texto hasta hacerlo ilegible.

### Estado vacío

``` html
<div class="flex flex-col items-center justify-center rounded-xl border border-dashed border-default bg-neutral-secondary/50 px-5 py-10 text-center">
  <div class="mb-4 flex size-14 items-center justify-center rounded-2xl bg-neutral-tertiary text-muted">
    <i class="fa-solid fa-inbox text-2xl"></i>
  </div>

  <h3 class="text-sm font-semibold text-heading">
    No hay elementos
  </h3>

  <p class="mt-2 max-w-sm text-xs leading-relaxed text-muted">
    Cuando existan elementos aparecerán aquí.
  </p>
</div>
```

------------------------------------------------------------------------

## 7. Modales

Los modales deben seguir el mismo lenguaje visual:

-   Título claro.
-   Contenido separado por secciones.
-   Campos con los tokens del tema.
-   Errores con `text-danger`.
-   Acciones al final, separadas por un borde.
-   En pantallas pequeñas, evitar anchuras rígidas y permitir scroll del
    contenido.

Ejemplo de estructura interior:

``` html
<form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
  <section class="space-y-3">
    <!-- Campos -->
  </section>

  <footer class="flex flex-col-reverse gap-3 border-t border-default pt-5 sm:flex-row sm:justify-end">
    <!-- Acciones -->
  </footer>
</form>
```

El tamaño, el fondo y el comportamiento del modal deben seguir siendo
responsabilidad de `shared-modal`, no de cada formulario que lo utiliza.

------------------------------------------------------------------------

## 8. Responsive: reglas prácticas

Tailwind es mobile-first. Las clases sin prefijo se aplican a móvil y
los prefijos amplían el diseño.

  Necesidad                      Patrón
  ------------------------------ -------------------------------------
  Padding                        `p-4 sm:p-6 lg:p-8`
  Dos columnas                   `grid grid-cols-1 sm:grid-cols-2`
  Cabecera vertical/horizontal   `flex flex-col sm:flex-row`
  Acciones apiladas/en línea     `flex flex-col-reverse sm:flex-row`
  Ancho completo                 `w-full`
  Ancho máximo                   `max-w-4xl mx-auto`
  Evitar desbordamiento          `min-w-0`, `overflow-hidden`
  Tabla desplazable              `overflow-x-auto`
  Texto largo                    `break-words`

Comprobar al menos:

-   Móvil estrecho.
-   Móvil habitual.
-   Tablet.
-   Escritorio.

No utilizar anchuras fijas si un `w-full`, `max-w-*` o una cuadrícula
puede resolverlo.

------------------------------------------------------------------------

## 9. Iconos y decoración

El proyecto utiliza Font Awesome en los ejemplos actuales.

-   Utilizar iconos para reforzar el significado, no para decorar cada
    texto.
-   Mantener tamaños coherentes (`text-xs`, `text-sm`, `text-lg`).
-   Colocar iconos dentro de superficies suaves:
    `bg-brand/10 text-brand`.
-   Evitar añadir iconos distintos para acciones equivalentes en
    diferentes módulos.

------------------------------------------------------------------------

## 10. Modo claro y oscuro: preparación para el futuro

### 10.1. Decisión de arquitectura

El modo se controla mediante la clase `dark` en el elemento `<html>`:

``` html
<html class="dark">
```

-   Sin `dark`: modo claro.
-   Con `dark`: modo oscuro.

La interfaz no debe depender de clases manuales distintas en cada
componente. Los tokens CSS cambian al activar o desactivar la clase y
Tailwind consume esos tokens.

### 10.2. Futuro botón de cambio de modo

Cuando se implemente el selector, debe existir **un único punto
responsable de cambiar el tema**, por ejemplo un `ThemeService` global.

Responsabilidades previstas:

1.  Mantener el modo seleccionado: `light`, `dark` o `system`.
2.  Aplicar o retirar `dark` en `document.documentElement`.
3.  Persistir la preferencia del usuario, por ejemplo en `localStorage`.
4.  Si el modo es `system`, consultar la preferencia del sistema
    operativo.
5.  Permitir que el botón de la cabecera solicite el cambio al servicio.
6.  Evitar que cada componente gestione su propio tema.

Esquema de comportamiento:

``` text
ThemeService
    |
    +-- Lee la preferencia guardada
    |
    +-- Resuelve light / dark / system
    |
    +-- Añade o elimina html.dark
    |
    +-- Persiste la preferencia
    |
    +-- Expone el tema actual a la interfaz

Botón de tema
    |
    +-- Consulta el tema actual
    +-- Solicita el cambio al ThemeService
```

### 10.3. API orientativa para Angular

La siguiente API es una propuesta para implementar en el futuro; no
presupone que ya exista en el proyecto.

``` ts
export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeState {
  mode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
}
```

El servicio debería exponer una señal de estado y métodos como:

``` ts
setMode(mode: ThemeMode): void;
toggleMode(): void;
```

El botón no debería manipular directamente el DOM ni duplicar la lógica
de persistencia.

**Importante:** al implementar el servicio, contemplar SSR si la
aplicación lo utiliza, evitar accesos a `document` o `localStorage`
fuera del navegador y prevenir un destello del tema incorrecto durante
la carga inicial.

------------------------------------------------------------------------

## 11. Angular: conservar la lógica existente

Al aplicar este patrón a un componente existente:

-   Mantener `formGroup`, `formControlName` y validadores.
-   Mantener `onSubmit()` y los eventos existentes.
-   Mantener `@if`, `@else`, `@for`, `@defer` y sus condiciones.
-   Mantener `track` en los bucles.
-   Mantener las señales y los servicios.
-   Mantener las claves de traducción existentes.
-   No inventar métodos, propiedades, inputs o outputs.
-   No modificar contratos de API por motivos visuales.
-   No eliminar estados de carga, errores o estados vacíos.

Si se necesitan nuevas claves de traducción, indicarlas explícitamente
para añadirlas a los catálogos.

------------------------------------------------------------------------

## 12. Checklist antes de dar una pantalla por terminada

### Diseño

-   [ ] Utiliza los tokens semánticos del tema.
-   [ ] No tiene colores fijos innecesarios.
-   [ ] Mantiene la jerarquía de títulos y descripciones.
-   [ ] Usa los componentes compartidos disponibles.
-   [ ] Tiene espaciado y bordes coherentes.
-   [ ] No introduce estilos duplicados sin necesidad.

### Responsive

-   [ ] Se visualiza correctamente en móvil.
-   [ ] Los campos no desbordan sus contenedores.
-   [ ] Los botones se adaptan al ancho disponible.
-   [ ] Las tablas tienen una estrategia para pantallas estrechas.
-   [ ] Los modales permiten consultar todo su contenido.

### Claro y oscuro

-   [ ] Los títulos utilizan `text-heading`.
-   [ ] Los textos utilizan `text-body`.
-   [ ] Los textos secundarios utilizan `text-muted`.
-   [ ] Los fondos utilizan `bg-neutral-*`.
-   [ ] Los bordes utilizan `border-default`.
-   [ ] Inputs, selects y textareas tienen fondo y texto adaptables.
-   [ ] Los componentes DaisyUI respetan los colores del tema.

### Angular y funcionalidad

-   [ ] No se ha alterado la lógica del formulario.
-   [ ] Se mantienen validaciones y mensajes de error.
-   [ ] Se mantienen eventos y métodos.
-   [ ] Se mantienen las claves de traducción.
-   [ ] No se han añadido propiedades o métodos inexistentes.
-   [ ] La pantalla compila y se puede utilizar.

------------------------------------------------------------------------

## 13. Regla final para nuevas funcionalidades

Cuando se cree una pantalla o componente nuevo, seguir este orden:

1.  Reutilizar los componentes compartidos.
2.  Construir la estructura con Tailwind CSS.
3.  Aplicar los tokens semánticos del tema.
4.  Añadir los estados de carga, error y vacío.
5.  Adaptar el diseño a móvil, tablet y escritorio.
6.  Comprobar modo claro y oscuro.
7.  Verificar que la lógica Angular sigue intacta.
8.  Revisar el checklist de esta guía.

> **Regla de oro:** ningún componente nuevo debe decidir sus propios
> colores de modo claro u oscuro. Debe consumir los tokens globales.
> Así, cuando se incorpore el botón de cambio de tema, toda la
> aplicación podrá adaptarse desde un único punto.
