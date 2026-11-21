import { HttpContextToken } from '@angular/common/http';

/**
 * Token para excluir el interceptor de idioma de una petición HTTP.
 *
 * <p>Permite evitar dependencias circulares cuando un servicio utilizado
 * por el interceptor realiza sus propias peticiones HTTP.</p>
 *
 * <p>Pasos de implementación:</p>
 * <ol>
 *   <li>Crear este token para identificar las peticiones que deben omitir
 *       el interceptor.</li>
 *   <li>Modificar el interceptor para comprobar el token antes de inyectar
 *       el servicio de idioma:
 *       <pre>
 *       if (req.context.get(SKIP_LANGUAGE_INTERCEPTOR)) {
 *           return next(req);
 *       }
 *       </pre>
 *   </li>
 *   <li>Añadir el contexto a la petición HTTP que obtiene los idiomas:
 *       <pre>
 *       context: new HttpContext().set(SKIP_LANGUAGE_INTERCEPTOR, true)
 *       </pre>
 *   </li>
 * </ol>
 *
 * @default false
 */
export const SKIP_LANGUAGE_INTERCEPTOR =
  new HttpContextToken<boolean>(() => false);
