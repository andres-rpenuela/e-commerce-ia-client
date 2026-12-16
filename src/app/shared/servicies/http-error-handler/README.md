# HttpErrorHandlerService

Servicio compartido para centralizar y gestionar los errores HTTP producidos durante las peticiones realizadas desde Angular.

Su objetivo es evitar la duplicación de código en los componentes y servicios, proporcionando un único punto de gestión para los errores de autenticación, autorización y errores generales de la API.

## Índice

1. [Descripción](#1-descripción)
2. [Objetivos](#2-objetivos)
3. [Estructura de archivos](#3-estructura-de-archivos)
4. [Funcionamiento](#4-funcionamiento)
  - [4.1. Error de autenticación (401)](#41-error-de-autenticación-401)
  - [4.2. Error de autorización (403)](#42-error-de-autorización-403)
  - [4.3. Errores generales](#43-errores-generales)
5. [Configuración](#5-configuración)
  - [5.1. HttpErrorHandlerOptions](#51-httperrorhandleroptions)
  - [5.2. Valores predeterminados](#52-valores-predeterminados)
6. [Integración](#6-integración)
7. [Manual de uso](#7-manual-de-uso)
  - [7.1. Uso básico](#71-uso-básico)
  - [7.2. Configurar un mensaje alternativo](#72-configurar-un-mensaje-alternativo)
  - [7.3. Operación no autorizada (403)](#73-operación-no-autorizada-403)
  - [7.4. Acceso no autorizado a una página (403)](#74-acceso-no-autorizado-a-una-página-403)
  - [7.5. Personalizar la ruta de acceso denegado](#75-personalizar-la-ruta-de-acceso-denegado)
  - [7.6. Error general con redirección](#76-error-general-con-redirección)
  - [7.7. Configurar varias opciones](#77-configurar-varias-opciones)
8. [Resumen de casos de uso](#8-resumen-de-casos-de-uso)
9. [Consideraciones importantes](#9-consideraciones-importantes)

---

## 1. Descripción

`HttpErrorHandlerService` es un servicio compartido que centraliza el tratamiento de los errores HTTP recibidos desde el backend.

Permite gestionar automáticamente los siguientes escenarios:

- **401 - Unauthorized:** redirige al usuario a la página de inicio de sesión.
- **403 - Forbidden:** muestra una notificación o redirige a una página de acceso denegado, dependiendo de la configuración.
- **Otros errores HTTP:** intenta obtener el mensaje proporcionado por el backend y, si no existe, utiliza un mensaje alternativo.

Además, permite configurar el comportamiento mediante un objeto de opciones, evitando tener que modificar el servicio para personalizar cada caso de uso.

## 2. Objetivos

- Centralizar el tratamiento de errores HTTP.
- Evitar duplicar bloques `subscribe()` en los componentes.
- Mantener un comportamiento consistente en toda la aplicación.
- Diferenciar los errores de autenticación de los errores de autorización.
- Mostrar los mensajes proporcionados por el backend.
- Permitir personalizar los mensajes alternativos.
- Permitir configurar redirecciones según el tipo de error.

## 3. Estructura de archivos

```text
src/
└── app/
    └── shared/
        └── services/
            └── http-error-handler/
                ├── http-error-handler.service.ts
                └── interfaces/
                    └── http-error-handler-options.interface.ts
```

**Responsabilidad de cada archivo:**

| Archivo | Responsabilidad |
|---|---|
| `http-error-handler.service.ts` | Centraliza y ejecuta la gestión de errores HTTP. |
| `http-error-handler-options.interface.ts` | Define las opciones disponibles para personalizar el comportamiento del servicio. |

## 4. Funcionamiento

El servicio recibe un `HttpErrorResponse` y comprueba su código de estado HTTP para determinar cómo debe actuar.

### Flujo de ejecución

```mermaid
flowchart TD
    A["Recibir HttpErrorResponse"] --> B["Registrar error en consola"]
    B --> C{"¿Código 401?"}

    C -->|Sí| D["Redirigir a /login"]
    C -->|No| E{"¿Código 403?"}

    E -->|Sí| F{"¿Redirección activada?"}
    F -->|Sí| G["Redirigir a /access-denied"]
    F -->|No| H["Mostrar Toast de autorización"]

    E -->|No| I["Obtener cuerpo de respuesta"]
    I --> J["Extraer mensaje del backend"]
    J --> K{"¿Existe mensaje?"}
    K -->|No| L["Utilizar fallback"]
    K -->|Sí| M["Utilizar mensaje del backend"]

    L --> N["Mostrar Toast"]
    M --> N

    N --> O{"¿Existe redirectTo?"}
    O -->|Sí| P["Redirigir a la ruta indicada"]
    O -->|No| Q["Finalizar"]
    P --> Q
    D --> Q
    G --> Q
    H --> Q
```

### 4.1. Error de autenticación (401)

El código HTTP `401 Unauthorized` indica que la petición no dispone de una autenticación válida.

**Comportamiento:**

1. Detecta el código `401`.
2. Redirige al usuario a `/login`.
3. Finaliza la ejecución del método.

No muestra una notificación Toast ni continúa con el tratamiento de errores generales.

### 4.2. Error de autorización (403)

El código HTTP `403 Forbidden` indica que el usuario no tiene permisos suficientes para realizar la operación solicitada.

El comportamiento depende de la opción `redirectOnForbidden`.

**Opción desactivada:**

- Muestra una notificación indicando que el usuario no tiene permisos.
- Mantiene al usuario en la página actual.

**Opción activada:**

- Redirige al usuario a la página de acceso denegado.
- Por defecto, utiliza la ruta `/access-denied`.
- Permite configurar una ruta alternativa mediante `redirectOnForbiddenPath`.

### 4.3. Errores generales

Para el resto de errores HTTP, el servicio intenta extraer la información proporcionada por el backend.

El orden de prioridad es:

1. Detalles del error (`details`), si existen.
2. Mensaje general del backend (`message`).
3. Mensaje alternativo configurado (`fallbackMessage`).
4. Mensaje genérico predeterminado.

Una vez obtenido el mensaje, se muestra mediante `ToastService`.

Si se ha configurado `redirectTo`, se realiza la navegación después de mostrar la notificación.

## 5. Configuración

El comportamiento del servicio se personaliza mediante la interfaz `HttpErrorHandlerOptions`.

### 5.1. HttpErrorHandlerOptions

```ts
/**
 * Opciones para personalizar el tratamiento de errores HTTP.
 *
 * @since 1.0.0
 */
export interface HttpErrorHandlerOptions {

  /**
   * Mensaje alternativo cuando el backend no proporciona
   * información sobre el error.
   *
   * Por defecto: 'Ha ocurrido un error inesperado.'
   */
  fallbackMessage?: string;

  /**
   * Ruta a la que redirigir después de mostrar la notificación
   * de un error HTTP general.
   *
   * Por defecto: undefined (sin redirección).
   */
  redirectTo?: string[];

  /**
   * Indica si debe redirigir a una página de acceso denegado
   * cuando se recibe un error de autorización (403).
   *
   * Por defecto: false.
   */
  redirectOnForbidden?: boolean;

  /**
   * Ruta a la que redirigir cuando se recibe un error 403
   * y redirectOnForbidden está activado.
   *
   * Por defecto: '/access-denied'.
   */
  redirectOnForbiddenPath?: string;
}
```

### 5.2. Valores predeterminados

Todas las propiedades de configuración son opcionales.

| Propiedad | Tipo | Valor predeterminado | Descripción |
|---|---|---|---|
| `fallbackMessage` | `string` | `'Ha ocurrido un error inesperado.'` | Mensaje alternativo si el backend no proporciona información. |
| `redirectTo` | `string[]` | `undefined` | Ruta para errores generales. |
| `redirectOnForbidden` | `boolean` | `false` | Activa la redirección para errores 403. |
| `redirectOnForbiddenPath` | `string` | `'/access-denied'` | Ruta de destino para errores 403. |

**Importante:** las interfaces de TypeScript únicamente definen la estructura y los tipos de los datos. Los valores predeterminados se establecen dentro del método `handle()`.

## 6. Integración

Para utilizar el servicio, es necesario inyectarlo en el componente o servicio desde el que se gestionan las peticiones HTTP.

Ejemplo utilizando `inject()`:

```ts
import { inject } from '@angular/core';
import { HttpErrorHandlerService } from '@shared/services/http-error-handler/http-error-handler.services';

export class TechnicalRoleListComponent {

  private readonly httpErrorHandler = inject(HttpErrorHandlerService);

}
```

Una vez inyectado, se puede utilizar dentro del bloque `error` de cualquier suscripción RxJS.

**Ejemplo general:**

```ts
this.technicalRoleService.findAllTechnicalRolesBasic()
  .subscribe({
    next: roles => {
      this.technicalRoleBasicList.set(roles);
    },
    error: error => {
      this.httpErrorHandler.handle(error);
    }
  });
```

## 7. Manual de uso

El método `handle()` recibe dos parámetros:

```ts
handle(
  error: HttpErrorResponse,
  options: HttpErrorHandlerOptions = {}
): void
```

- `error`: error HTTP recibido.
- `options`: objeto opcional con las opciones de configuración.

### 7.1. Uso básico

Utiliza el servicio sin proporcionar opciones adicionales.

```ts
error: error => this.httpErrorHandler.handle(error)
```

**Resultado:**

| Código HTTP | Comportamiento |
|---|---|
| 401 | Redirige a `/login`. |
| 403 | Muestra un Toast de autorización. |
| Otros | Muestra el mensaje del backend o el mensaje genérico. |

### 7.2. Configurar un mensaje alternativo

Permite establecer un mensaje específico cuando el backend no proporciona información sobre el error.

```ts
error: error => this.httpErrorHandler.handle(error, {
  fallbackMessage: 'No ha sido posible obtener los roles técnicos.'
})
```

**Resultado:**

- Si el backend proporciona detalles, se muestran los detalles.
- Si proporciona un mensaje general, se muestra ese mensaje.
- Si no proporciona información, se muestra el `fallbackMessage`.

### 7.3. Operación no autorizada (403)

Cuando un usuario intenta realizar una operación para la que no tiene permisos, normalmente interesa mostrar una notificación y mantenerlo en la página actual.

```ts
error: error => this.httpErrorHandler.handle(error, {
  fallbackMessage: 'No ha sido posible eliminar el rol técnico.'
})
```

**Resultado si el backend devuelve 403:**

```text
No tienes permisos para realizar esta acción.
```

El usuario permanece en la página actual.

**Ejemplos de uso:**

- Eliminar un rol técnico.
- Crear un permiso.
- Modificar un recurso.
- Ejecutar una operación restringida.

### 7.4. Acceso no autorizado a una página (403)

Cuando el usuario intenta acceder a una página completa para la que no tiene permisos, puede ser conveniente redirigirlo a una página específica.

```ts
error: error => this.httpErrorHandler.handle(error, {
  fallbackMessage: 'No ha sido posible obtener los roles técnicos.',
  redirectOnForbidden: true
})
```

**Resultado si el backend devuelve 403:**

```text
/access-denied
```

El usuario es redirigido a la página de acceso denegado.

**Ejemplos de uso:**

- Acceder al listado de usuarios sin permisos.
- Acceder a la administración de roles.
- Consultar una sección restringida de la aplicación.

### 7.5. Personalizar la ruta de acceso denegado

Permite modificar la ruta utilizada cuando se recibe un error 403.

```ts
error: error => this.httpErrorHandler.handle(error, {
  redirectOnForbidden: true,
  redirectOnForbiddenPath: '/dashboard'
})
```

**Resultado si el backend devuelve 403:**

```text
/dashboard
```

### 7.6. Error general con redirección

Permite mostrar el mensaje del backend o el mensaje alternativo y, posteriormente, navegar a otra página.

```ts
error: error => this.httpErrorHandler.handle(error, {
  fallbackMessage: 'No ha sido posible obtener los permisos.',
  redirectTo: ['/permissions']
})
```

**Resultado:**

1. Obtiene el mensaje del backend.
2. Si no existe, utiliza el mensaje alternativo.
3. Muestra el mensaje mediante ToastService.
4. Redirige a `/permissions`.

**Importante:** `redirectTo` se aplica únicamente a los errores generales. Los códigos 401 y 403 tienen su propio tratamiento y finalizan la ejecución antes de llegar a esa opción.

### 7.7. Configurar varias opciones

También es posible combinar varias propiedades en una misma llamada.

```ts
error: error => this.httpErrorHandler.handle(error, {
  fallbackMessage: 'No ha sido posible obtener los roles técnicos.',
  redirectTo: ['/technical-roles'],
  redirectOnForbidden: true,
  redirectOnForbiddenPath: '/access-denied'
})
```

**Resultado:**

| Código HTTP | Comportamiento |
|---|---|
| 401 | Redirige a `/login`. |
| 403 | Redirige a `/access-denied`. |
| Otros | Muestra el mensaje del backend o el fallback y redirige a `/technical-roles`. |

## 8. Resumen de casos de uso

| Caso de uso | Configuración | Resultado |
|---|---|---|
| Uso básico | `handle(error)` | Gestión predeterminada. |
| Mensaje personalizado | `fallbackMessage` | Personaliza el mensaje alternativo. |
| Operación no autorizada | `redirectOnForbidden: false` | Muestra Toast y mantiene la página. |
| Página no autorizada | `redirectOnForbidden: true` | Redirige a `/access-denied`. |
| Ruta 403 personalizada | `redirectOnForbiddenPath` | Redirige a la ruta configurada. |
| Error general con navegación | `redirectTo` | Muestra Toast y navega. |
| Varias opciones | Combinación de propiedades | Aplica la configuración correspondiente. |

## 9. Consideraciones importantes

1. **Autenticación y autorización son conceptos diferentes.**
  - `401`: el usuario no está autenticado correctamente.
  - `403`: el usuario está autenticado, pero no dispone de permisos suficientes.

2. **Los errores 401 y 403 tienen prioridad.**  
   Ambos se gestionan antes de procesar los errores generales.

3. **La configuración es opcional.**  
   Si no se proporciona el objeto `options`, el servicio utiliza sus valores predeterminados.

4. **Los mensajes del backend tienen prioridad sobre el fallback.**  
   El mensaje alternativo únicamente se utiliza cuando no existe información aprovechable en la respuesta.

5. **`redirectTo` no afecta a los errores 401 y 403.**  
   Cada uno dispone de su propio flujo de ejecución.

6. **La redirección 403 debe utilizarse según el contexto.**
  - Para operaciones individuales, suele ser preferible mostrar un Toast.
  - Para el acceso a páginas restringidas, puede ser más apropiado redirigir a una página de acceso denegado.

7. **La seguridad debe validarse en el backend.**  
   La gestión de errores en Angular mejora la experiencia de usuario, pero no sustituye la comprobación de permisos en el servidor.

---

**Conclusión**

`HttpErrorHandlerService` permite centralizar el tratamiento de errores HTTP y mantener un comportamiento homogéneo en toda la aplicación.

Gracias a `HttpErrorHandlerOptions`, cada componente puede adaptar la gestión de errores a su contexto sin duplicar lógica ni modificar el servicio compartido.
