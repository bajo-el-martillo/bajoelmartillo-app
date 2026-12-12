# 01 · Arquitectura

## 1. Visión general

```mermaid
flowchart LR
  subgraph Navegador
    PUB[Páginas públicas]
    CU[Cuenta del postor]
    OF[Oficina]
    SALA[Sala de puja]
  end
  subgraph Netlify
    CDN[CDN: estático e ISR]
    FN[Funciones: Server Actions y rutas]
    MW[Función de edge: sesión]
    CRON[Funciones programadas]
  end
  subgraph Supabase
    AUTH[Auth]
    DB[(Postgres con RLS)]
    ST[Storage]
    RT[Realtime]
  end
  EXT[Correo y WhatsApp]
  PUB --> CDN
  OF --> FN
  CU --> FN
  MW --> AUTH
  FN --> AUTH
  FN --> DB
  FN --> ST
  FN --> EXT
  SALA -- "RPC registrar_puja" --> DB
  CRON --> DB
  CRON --> EXT
  DB -- "disparador realtime.send" --> RT
  RT -- "evento de puja" --> SALA
```

El navegador habla con dos servicios:

- **Netlify** entrega el sitio y ejecuta el código de Next.js (páginas de servidor, Server Actions y rutas).
- **Supabase** guarda los datos, autentica, almacena archivos y transmite los eventos de la puja.

## 2. Stack

| Capa | Tecnología |
|---|---|
| Interfaz | Next.js 15.5 con App Router, React 19, TypeScript estricto |
| Estilos | Tailwind CSS y shadcn/ui, instalados con `npx shadcn@latest init` |
| Datos | `@supabase/supabase-js` y `@supabase/ssr` |
| Validación | Zod en Server Actions, rutas y formularios (con `react-hook-form` y `zodResolver`) |
| Base de datos | Postgres de Supabase con migraciones de la CLI (`supabase/migrations`) |
| Pruebas | Vitest con Testing Library, pgTAP para la base y Playwright para el flujo completo |
| Despliegue | Netlify con `@netlify/plugin-nextjs` |

Reglas de versiones:

- Mantener Next.js 15. En Next 16 el archivo `middleware.ts` pasa a llamarse `proxy.ts`.
- No adivinar versiones al agregar dependencias: instalar sin versión fija y confirmar lo que quedó en `package.json`.
- No fijar la versión de `@netlify/plugin-nextjs`.

## 3. Dónde vive cada cosa

| Necesidad | Dónde se implementa |
|---|---|
| Leer datos | Componentes de servidor con el cliente de Supabase del servidor; políticas RLS deciden qué se ve |
| Crear o editar mandantes, bienes, remates y lotes | Server Actions con validación Zod; escriben con la sesión del usuario |
| Inscripción de un postor | Server Action que valida y sube los archivos; la inserción queda sujeta a RLS |
| Registrar una puja, abrir o cerrar un lote, adjudicar | Funciones RPC de Postgres, llamadas desde el navegador |
| Revisar inscripciones y registrar pagos | Server Actions |
| Eventos de la sala en vivo | Disparadores de Postgres que llaman a `realtime.send` |
| Envío de correo y WhatsApp | Módulo `lib/notificaciones`, ejecutado por Server Actions y por las funciones programadas |
| Recordatorios y reintentos | Funciones programadas en `netlify/functions` |
| Documentos | Vistas de servidor con estilos de impresión |

Las funciones RPC son el único punto de entrada para la puja. La tabla `pujas` no acepta escrituras directas desde los roles `anon` ni `authenticated`.

## 4. Roles y permisos

| Rol | Cómo se obtiene | Qué puede hacer |
|---|---|---|
| Visitante | Sin cuenta | Ver catálogo, detalle de remates y la sala en vivo |
| Postor | Registro público | Completar su perfil, inscribirse a remates, pujar en línea, ver sus pujas y el estado de su garantía |
| Asistente | Invitación de la oficina | Gestionar mandantes, bienes, remates y avisos; revisar inscripciones; registrar pagos y gastos; generar documentos |
| Martillero | Invitación de la oficina | Todo lo del asistente, más iniciar, pausar y finalizar el remate, dirigir la puja, adjudicar, anular pujas, cancelar remates e invitar miembros |

Reglas:

- Un miembro de la oficina no puede inscribirse como postor en los remates de su propia oficina.
- La sesión se comprueba siempre con `supabase.auth.getClaims()`. En el servidor no se usa `getSession()` para decidir permisos.
- El permiso real lo impone la base con RLS. Las comprobaciones de la interfaz solo ocultan botones.

## 5. Flujo de un remate

1. **Preparación.** El equipo registra al mandante y los bienes, crea el remate en borrador, agrega lotes con su base y redacta las bases.
2. **Publicación.** El remate pasa a publicado y aparece en el catálogo. El equipo registra en qué medios se publicó el aviso.
3. **Inscripción.** El postor completa su perfil, acepta las bases y sube su cédula y el comprobante de la garantía. La inscripción queda pendiente.
4. **Revisión.** La oficina revisa los antecedentes, registra la garantía como pago y aprueba la inscripción, o la rechaza con un motivo. El postor recibe el aviso.
5. **Recordatorios.** Los postores aprobados reciben un aviso 24 horas y 1 hora antes del remate.
6. **Día del remate.** El martillero inicia el remate y abre el primer lote. Las pujas de sala y las en línea entran en la misma secuencia. El martillero adjudica a la mejor puja o declara el lote desierto, y continúa con el siguiente lote.
7. **Postores que llegan a la sala sin cuenta.** El equipo los registra desde la consola con nombre, RUT y garantía. Quedan habilitados solo para pujar en la sala.
8. **Cobro y cierre.** La oficina registra el pago del precio y de la comisión, devuelve las garantías a quienes no ganaron y genera el acta, la adjudicación y la rendición de cuentas.

### Estados

| Entidad | Estados |
|---|---|
| Remate | `borrador`, `publicado`, `en_curso`, `en_pausa`, `finalizado`, `cancelado` |
| Lote | `pendiente`, `en_puja`, `adjudicado`, `desierto`, `postergado` |
| Inscripción | `pendiente`, `aprobada`, `rechazada`, `retirada` |

Transiciones:

- Remate: `borrador` a `publicado` y de vuelta; `publicado` a `en_curso`; `en_curso` a `en_pausa` y de vuelta; `en_curso` a `finalizado`; `borrador` o `publicado` a `cancelado`.
- Lote: `pendiente` o `postergado` a `en_puja`; `en_puja` a `adjudicado`, `desierto`, `pendiente` o `postergado`; `adjudicado` o `desierto` a `en_puja` solo al reabrir el lote.
- Solo un lote del remate puede estar `en_puja` a la vez.

El remate se finaliza de forma explícita, cuando todos sus lotes están resueltos.

## 6. Puja híbrida

### Regla de la puja

- La primera puja debe ser igual o mayor que la base del lote.
- Cada puja siguiente debe ser igual o mayor que la puja vigente más el incremento mínimo del lote.
- Si el lote no define incremento, la puja debe superar la vigente en 1 CLP o 0,01 UF.
- Toda puja queda guardada con fecha y hora del servidor. Nunca se borra.

### Un solo orden para la sala y la internet

La función `registrar_puja` (ver 02-datos) atiende los dos orígenes:

- **En línea.** El navegador del postor llama a la función. La función comprueba que la inscripción sea suya y esté aprobada.
- **Sala.** El martillero elige el postor en la consola y llama a la misma función con el origen `sala`. La función comprueba que quien llama es martillero de esa oficina.

La función bloquea la fila del lote antes de validar. Dos pujas que llegan juntas esperan su turno: la segunda se rechaza con `MONTO_INSUFICIENTE` si la primera ya la superó.

### Adjudicación

- La consola muestra a quién se adjudicaría y por qué monto, calculado con los datos vigentes.
- Al confirmar, la función `adjudicar_lote` compara el monto vigente con el que el martillero vio. Si cambió, responde `MONTO_CAMBIO` y la consola muestra los datos nuevos para que confirme otra vez.
- Si no hay pujas válidas, el martillero declara el lote desierto.

### Correcciones

- Anular una puja exige un motivo. La puja no se borra: queda marcada como anulada.
- Si se anula la puja ganadora, el monto vigente vuelve a la puja válida más alta.
- Reabrir un lote ya adjudicado o desierto exige un motivo y queda en la auditoría.

### Postores de sala sin cuenta

Son inscripciones sin usuario asociado, creadas por el equipo con la función `crear_postor_sala`. Pueden recibir pujas de sala y nunca pujan en línea.

### Resistencia a fallos

- Cada puja viaja con una clave única de idempotencia. Si el navegador reintenta, se devuelve la puja ya guardada y no se duplica.
- La sala en línea trata los eventos en tiempo real como avisos. Una puja se considera aceptada solo cuando la función responde.
- Si el canal en tiempo real falla, la sala consulta el estado cada 10 segundos y muestra un aviso de conexión inestable.
- La consola del martillero depende de su conexión. Si se corta, las pujas en línea siguen entrando y las de sala no. El martillero puede pausar el remate mientras se recupera.

## 7. Tiempo real

| Elemento | Decisión |
|---|---|
| Canal | Un canal por remate, con tema `remate:<id>`, creado con `config: { private: true }` |
| Origen de los eventos | Disparadores de Postgres que llaman a `realtime.send` al insertar o anular una puja y al cambiar el estado de un lote o del remate |
| Contenido | Solo datos públicos: lote, monto, origen, número de postor y fecha. Nunca nombres ni documentos |
| Quién escucha | Visitantes y usuarios con sesión |
| Quién publica | Solo la base. En `realtime.messages` hay políticas de lectura y ninguna de escritura |
| Configuración del proyecto | Desactivar Allow public access en los ajustes de Realtime, para que todos los canales pasen por las políticas |

No se usa Postgres Changes sobre la tabla `pujas`: Supabase verifica los permisos una vez por espectador y por cada cambio, lo que complica la base cuando hay mucha gente mirando.

Los clientes deben cerrar su canal al salir de la sala (`supabase.removeChannel`).

## 8. Catálogo público, renderizado y caché

| Ruta | Acceso | Renderizado |
|---|---|---|
| `/` | Público | Estático con revalidación de 15 minutos |
| `/remates` | Público | Dinámico, porque responde a filtros por URL |
| `/remates/[slug]` | Público | ISR con revalidación de 60 segundos y revalidación a demanda al publicar o editar |
| `/remates/[slug]/en-vivo` | Público | Dinámico; los montos llegan por tiempo real |
| `/cuenta/*` | Postor | Dinámico |
| `/oficina/*` | Equipo | Dinámico |
| `/oficina/remates/[id]/consola` y `/pantalla` | Equipo | Dinámico |

Reglas:

- Las páginas autenticadas usan `export const dynamic = 'force-dynamic'`. Nunca se aplica ISR donde se refresca la sesión, porque la respuesta puede quedar en caché con la cookie de otro usuario.
- Las páginas públicas no muestran datos del visitante en el servidor. El menú de cuenta se carga en el cliente.
- Al publicar o editar un remate, el Server Action llama a `revalidateTag` con la etiqueta `remate-<id>` y a `revalidatePath('/remates')`.
- Las fechas se guardan en UTC y se muestran en la zona `America/Santiago`, con formato aplicado solo en el cliente para evitar diferencias entre servidor y navegador.
- Imágenes con `next/image`. En `next.config.ts` se agrega el dominio de Supabase a `remotePatterns` para que las optimice el CDN de imágenes de Netlify.
- Agregar `sitemap.ts`, `robots.ts` y datos estructurados de tipo Event en el detalle.

## 9. Autenticación

| Elemento | Decisión |
|---|---|
| Proveedor | Supabase Auth con correo y contraseña, y Google |
| Confirmación de correo | Activada |
| Flujo | PKCE con sesiones en cookies, mediante `@supabase/ssr` |
| Clientes | `lib/supabase/client.ts` para el navegador y `lib/supabase/server.ts` para el servidor, creados en cada petición |
| Sesión | `middleware.ts` en la raíz llama a `getClaims()` y renueva la cookie. Se copia la lógica de la guía oficial de Supabase para Next.js sin cambios |
| Confirmación de correo | Plantilla ajustada para enlazar a `/auth/confirm?token_hash={{ .TokenHash }}&type=email` y ruta que llama a `verifyOtp` |
| Google | Ruta `/auth/callback` que llama a `exchangeCodeForSession` |
| Perfil | Un disparador en `auth.users` crea la fila en `perfiles` al registrarse |
| Claves | Usar las claves nuevas: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SECRET_KEY`. Las antiguas `anon` y `service_role` dejan de funcionar a fines de 2026 |
| Abuso | Activar el CAPTCHA de Supabase en registro, inicio de sesión y recuperación de clave |
| SMTP | Obligatorio configurar SMTP propio antes de abrir el registro al público |

`SUPABASE_SECRET_KEY` se usa solo en el servidor y nunca lleva el prefijo `NEXT_PUBLIC_`.

## 10. Archivos

| Bucket | Visibilidad | Contenido | Rutas |
|---|---|---|---|
| `bienes` | Público | Fotografías de los bienes | `bienes/<oficina_id>/<bien_id>/<uuid>.<ext>` |
| `privados` | Privado | Cédulas, comprobantes, bases adjuntas y comprobantes de gastos | `inscripciones/<id>/...`, `pagos/<id>/...`, `remates/<id>/...`, `gastos/<id>/...` |

- Las subidas se hacen desde el navegador directo a Storage, con políticas por ruta.
- Cédulas, comprobantes y bases adjuntas por la oficina se abren con una URL firmada de 60 segundos, pedida a una Server Action que usa la sesión del usuario.
- El PDF de bases que la oficina adjunta también lo descargan los visitantes sin cuenta. La Server Action comprueba que el remate esté visible al público y firma la URL con la clave secreta, que solo existe en el servidor.
- Límites: 10 MB por archivo; imágenes JPG, PNG o WebP; documentos PDF.
- No se guardan URLs públicas de archivos privados en ninguna tabla. Se guarda la ruta dentro del bucket.

## 11. Notificaciones y avisos

### Eventos

| Evento | Destinatario | Correo | WhatsApp |
|---|---|---|---|
| `inscripcion_recibida` | Correo de la oficina | Sí | No |
| `inscripcion_aprobada`, `inscripcion_rechazada` | Postor | Sí | Sí |
| `recordatorio_24h`, `recordatorio_1h` | Postores aprobados | Sí | Sí |
| `remate_modificado` | Postores aprobados, si cambia la fecha, el lugar o se cancela | Sí | Sí |
| `adjudicacion` | Postor ganador, con monto, comisión e instrucciones de pago | Sí | Sí |
| `garantia_devuelta` | Postor | Sí | No |

WhatsApp solo se envía a postores que aceptaron el aviso en su perfil.

### Envío

1. Toda notificación se registra primero en la tabla `notificaciones` con estado `pendiente`.
2. La acción que la originó intenta enviarla de inmediato.
3. Una función programada reintenta cada 5 minutos las que quedaron `fallida`, hasta 5 intentos.
4. La oficina ve los envíos fallidos en `/oficina/notificaciones` y puede reintentarlos.

Proveedores:

- **Correo:** Resend mediante su API, con el remitente verificado. El módulo `lib/notificaciones/email.ts` se escribe como plantilla.
- **WhatsApp:** sin proveedor definido. La interfaz `ProveedorWhatsApp` deja el canal desactivado hasta elegirlo (fase 5).

### Recordatorios

La función programada `recordatorios` corre cada 15 minutos, busca remates cuya fecha de inicio caiga en las próximas 24 horas o en la próxima hora y registra las notificaciones que falten. Un índice único por evento, destinatario y remate impide duplicados.

### Publicación en medios

En la primera versión, el equipo registra en `avisos_remate` en qué medios publicó y guarda el enlace. El detalle del remate incluye botones para compartir y una imagen de vista previa para redes.

Decisión revisable: la publicación automática en redes queda en la fase 5.

## 12. Documentos

| Documento | Ruta | Uso |
|---|---|---|
| Bases de remate | `/oficina/remates/[id]/documentos/bases` | Imprimir o guardar como PDF y adjuntarlo al remate |
| Acta del remate | `/oficina/remates/[id]/documentos/acta` | Detalle de las pujas y resultado de cada lote |
| Adjudicación | `/oficina/remates/[id]/documentos/adjudicacion` | Constancia por lote adjudicado |
| Rendición de cuentas | `/oficina/remates/[id]/documentos/rendicion` | Montos adjudicados, comisión, gastos y saldo para el mandante |

- Son componentes de servidor con una hoja de estilos `@media print` y un botón que llama a `window.print()`.
- Solo las puede abrir el equipo de la oficina.
- La rendición se calcula así: suma de montos adjudicados, menos la comisión cuando la paga el mandante, menos los gastos del remate.
- Decisión revisable: los PDF automáticos con `@react-pdf/renderer` son una ampliación posterior que no cambia el modelo de datos.

## 13. Estructura del proyecto

```text
app/
  (publico)/
    page.tsx
    remates/page.tsx
    remates/[slug]/page.tsx
    remates/[slug]/en-vivo/page.tsx
  (auth)/
    iniciar-sesion/page.tsx
    registrarse/page.tsx
    unirse/page.tsx
    auth/confirm/route.ts
    auth/callback/route.ts
  (cuenta)/cuenta/
    page.tsx
    perfil/page.tsx
    inscripciones/[id]/page.tsx
  (oficina)/oficina/
    page.tsx
    remates/page.tsx
    remates/nuevo/page.tsx
    remates/[id]/page.tsx
    remates/[id]/consola/page.tsx
    remates/[id]/pantalla/page.tsx
    remates/[id]/documentos/{bases,acta,adjudicacion,rendicion}/page.tsx
    mandantes/page.tsx
    bienes/page.tsx
    pagos/page.tsx
    notificaciones/page.tsx
    ajustes/page.tsx
components/
  ui/            componentes de shadcn/ui
  publico/  cuenta/  oficina/  puja/
lib/
  supabase/      client.ts, server.ts, actualizar-sesion.ts
  database.types.ts
  validaciones/  esquemas Zod
  puja/          hooks y utilidades de la sala
  notificaciones/ proveedores y plantillas
  utils.ts
middleware.ts
netlify/functions/
  recordatorios.mts
  notificaciones-pendientes.mts
supabase/
  config.toml
  migrations/
  seed.sql
  tests/
docs/diseno/
```

Convenciones:

- Los Server Actions viven en `actions.ts` junto a la página que los usa.
- Los componentes de shadcn/ui se agregan con `npx shadcn@latest add <componente>` y no se editan, salvo para la apariencia.
- Los tipos de la base se generan con `supabase gen types typescript` y se vuelven a generar después de cada migración.
- El código de `lib/notificaciones` no puede importar módulos de Next.js, porque lo usan las funciones programadas de Netlify.

## 14. Entornos, variables y despliegue

### Desarrollo local

- `npm run dev` para la aplicación.
- `supabase start` para la base local, con sus claves en `.env.local`. Los correos de autenticación se ven en Mailpit, en `http://127.0.0.1:54324`.
- `netlify dev` solo para probar las funciones programadas y las variables de Netlify.
- `supabase db reset` reconstruye la base local desde las migraciones y el seed.

### Variables

| Variable | Uso | Alcance en Netlify |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto | Builds y Functions |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública | Builds y Functions |
| `SUPABASE_SECRET_KEY` | Clave secreta, solo servidor | Functions |
| `NEXT_PUBLIC_SITE_URL` | URL del sitio, para enlaces en correos | Builds y Functions |
| `RESEND_API_KEY` | Envío de correo | Functions |
| `EMAIL_REMITENTE` | Dirección remitente verificada | Functions |
| `NOTIFICACIONES_HABILITADAS` | `false` en vistas previas | Functions |

- Las variables con prefijo `NEXT_PUBLIC_` se incrustan en el paquete del navegador durante la compilación. Cambiar cualquier variable exige un nuevo despliegue.
- Las variables de Functions se leen en las funciones programadas con `Netlify.env.get()`.
- En el contexto de vistas previas, `NOTIFICACIONES_HABILITADAS` vale `false` para que una vista previa no envíe correos reales.

### Despliegue

1. Aplicar las migraciones con `supabase db push` antes de publicar un despliegue que las necesite.
2. Desplegar en Netlify. El plugin compila la aplicación y publica las funciones.
3. Las funciones programadas solo corren en el despliegue publicado. Se prueban con Run now en el panel de Netlify o con `netlify functions:invoke`.

Las expresiones cron de Netlify usan la hora UTC. Se usan intervalos, como `*/5 * * * *`, que no dependen del cambio de horario de Chile.

### Límites del plan gratuito

| Servicio | Límite | Consecuencia |
|---|---|---|
| Supabase Realtime | 200 conexiones simultáneas por proyecto | Cada pestaña abierta en una sala ocupa una. Más de 200 espectadores exige el plan de pago |
| Supabase Realtime | 2 millones de mensajes al mes | Suficiente para el volumen esperado |
| Supabase | Pausa de proyectos gratuitos con poca actividad | Riesgo para producción |
| Netlify | 125 000 invocaciones de funciones al mes | Las pujas no consumen, porque van directas a Supabase |
| Netlify | 100 GB de ancho de banda al mes | Las imágenes optimizadas y el tráfico en tiempo real no pasan por Netlify |

## 15. Seguridad

- RLS activado en todas las tablas de `public`, sin excepción.
- Escritura de `pujas`, `auditoria` y `notificaciones` reservada a funciones de Postgres; los roles del cliente no tienen permiso directo.
- Las funciones con `security definer` fijan `search_path = ''`, usan nombres calificados y comprueban la identidad con `auth.uid()` en cada llamada.
- En las políticas, las funciones se envuelven en un `select` (por ejemplo `(select auth.uid())`) para que se evalúen una vez por consulta.
- Validación Zod en cada Server Action y ruta. El tamaño y tipo de archivo se validan además en el bucket.
- Límite de una puja por inscripción por segundo en la función de puja, para frenar envíos repetidos.
- Cabeceras de seguridad en `next.config.ts`: `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`.
- Datos personales: las cédulas solo las ve el equipo de la oficina y su dueño. Los resultados públicos muestran montos y el número de postor, nunca nombres.

## 16. Pruebas

| Tipo | Herramienta | Qué cubre |
|---|---|---|
| Unitarias | Vitest | Validación de RUT, formato de montos en CLP y UF, reglas de la interfaz de puja |
| Base de datos | pgTAP con `supabase test db` | Reglas de `registrar_puja`, transiciones de lotes y remates, permisos de cada rol |
| Extremo a extremo | Playwright | Registro, inscripción, aprobación, puja desde dos navegadores y adjudicación |
| Concurrencia | Script con peticiones paralelas | 50 pujas simultáneas sobre un lote: todas las aceptadas forman una secuencia creciente y el monto vigente es el máximo |

Casos obligatorios de la base de datos:

- Primera puja por debajo de la base: rechazada.
- Puja menor que la vigente más el incremento: rechazada.
- Puja en línea de un postor no aprobado: rechazada.
- Puja en línea a nombre de otra inscripción: rechazada.
- Puja de sala enviada por un asistente: rechazada.
- Puja con lote cerrado: rechazada.
- Reintento con la misma clave: devuelve la misma puja.
- Adjudicación con el monto cambiado: rechazada con `MONTO_CAMBIO`.
- Un postor no puede leer la inscripción de otro.

## 17. Riesgos conocidos

| Riesgo | Mitigación |
|---|---|
| Más de 200 personas en la misma sala | Plan de pago de Supabase, o sala con consulta periódica para visitantes |
| Corte de la conexión del martillero | Pausa del remate y reintento de las pujas de sala con clave de idempotencia |
| Correo de autenticación no entregado | SMTP propio, SPF, DKIM y DMARC configurados |
| Validez legal de la puja en línea | Historial inmutable y revisión legal antes de usar en remates judiciales |
| Pestañas abiertas sin cerrar el canal de tiempo real | Cerrar el canal al desmontar el componente |
| El proyecto gratuito de Supabase se pausa | Plan de pago para producción |
