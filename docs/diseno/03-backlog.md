# 03 · Backlog

Fases en orden de ejecución. Cada tarea se termina cuando cumple sus criterios de aceptación y `npm run lint`, `npm run typecheck`, `npm run test` y `npm run build` pasan sin errores.

## Definición de terminado

- Las consultas usan los tipos generados de la base.
- Toda entrada se valida con Zod.
- Ninguna clave secreta lleva el prefijo `NEXT_PUBLIC_`.
- Las páginas autenticadas son dinámicas.
- Los textos de la interfaz están en español.
- Los montos se muestran con `Intl.NumberFormat('es-CL')`.

## Fase 0 · Fundaciones

| Tarea | Qué incluye | Criterio de aceptación |
|---|---|---|
| F0.1 Interfaz base | Tailwind y shadcn/ui; carpeta `components/ui`; tipografías; tema claro | `npm run build` pasa y la portada usa un componente de shadcn/ui |
| F0.2 Conexión a Supabase | `lib/supabase/client.ts`, `server.ts` y `actualizar-sesion.ts`; `middleware.ts`; `.env.example`; páginas de error y no encontrada | Una página de servidor lee el estado de un remate y la sesión sobrevive a una recarga |
| F0.3 Migración inicial | Todo el modelo de 02-datos, funciones, disparadores, políticas y buckets; tipos generados | `supabase db reset` termina sin errores y el Security Advisor de Supabase no reporta tablas sin RLS |
| F0.4 Pruebas de la base | pgTAP para `registrar_puja`, `adjudicar_lote` y permisos | Los casos obligatorios de 01-arquitectura pasan |
| F0.5 Autenticación | Registro, inicio y cierre de sesión, confirmación de correo, recuperación de clave, Google | Un usuario se registra, confirma el correo, inicia sesión y llega a `/cuenta` |
| F0.6 Perfil | Formulario con nombre, teléfono, RUT y aceptación de WhatsApp | Un RUT con dígito verificador incorrecto se rechaza en el formulario y en la base |
| F0.7 Invitaciones | Crear invitación, aceptarla en `/unirse`, revocarla; script para crear la primera invitación en el proyecto remoto | Un usuario invitado acepta y aparece en `miembros_oficina` |
| F0.8 Scripts | `lint`, `typecheck`, `test`, `test:db`, `test:e2e` en `package.json` | Los cinco comandos existen y corren |

## Fase 1 · Mandantes, bienes y remates

| Tarea | Qué incluye | Criterio de aceptación |
|---|---|---|
| F1.1 Mandantes | Lista, crear, editar | Un asistente crea un mandante y queda asociado a su oficina |
| F1.2 Bienes | Lista, crear y editar con formulario según el tipo; subida de imágenes | Un inmueble guarda sus atributos y sus imágenes se ven en el detalle |
| F1.3 Remates | Crear en borrador, editar datos, administrar lotes con orden y base | No se puede publicar un remate sin lotes ni sin fecha |
| F1.4 Publicación | Publicar, volver a borrador, cancelar; registro de avisos | El remate aparece en el catálogo solo cuando está publicado |
| F1.5 Catálogo público | Portada, listado con filtros, detalle, sitemap, robots y datos estructurados | Un visitante sin cuenta encuentra un remate por tipo de bien y por región |
| F1.6 Bases de remate | Vista imprimible y campo para adjuntar el PDF | El detalle público ofrece la descarga del PDF adjunto |

## Fase 2 · Postores e inscripciones

| Tarea | Qué incluye | Criterio de aceptación |
|---|---|---|
| F2.1 Inscripción | Formulario con aceptación de bases, cédula y comprobante de garantía | Un postor se inscribe y su inscripción queda pendiente; un miembro de la oficina no puede inscribirse |
| F2.2 Revisión | Bandeja de inscripciones pendientes; aprobar o rechazar con motivo | El postor ve el cambio de estado en su cuenta |
| F2.3 Garantías | Registro de pagos de garantía y su verificación | La aprobación registra la garantía como pago verificado |
| F2.4 Correo | Proveedor de correo, plantillas, bandeja de salida y función programada de reintentos | La oficina recibe el aviso de una inscripción pendiente; un envío fallido se reintenta |
| F2.5 Recordatorios | Función programada de recordatorios | Un remate que empieza en 30 minutos genera el aviso de 1 hora una sola vez |
| F2.6 Cuenta del postor | Resumen, perfil y detalle de cada inscripción | El postor ve el estado de su inscripción y el link a su comprobante |

## Fase 3 · Puja híbrida

| Tarea | Qué incluye | Criterio de aceptación |
|---|---|---|
| F3.1 Funciones de la sala | `registrar_puja`, `adjudicar_lote`, `anular_puja`, `reabrir_lote`, `abrir_lote`, `suspender_lote`, `declarar_desierto_lote`, funciones del remate, `crear_postor_sala`, `estado_sala` | Las pruebas de la base de F0.4 pasan con las funciones completas |
| F3.2 Tiempo real | Disparadores con `realtime.send`, política de lectura y canal privado | Dos navegadores reciben la misma puja sin recargar |
| F3.3 Consola del martillero | Iniciar, pausar y reanudar; abrir y cerrar lotes; puja de sala; adjudicar; declarar desierto; registrar postor de sala | El martillero adjudica y los dos navegadores ven el cambio |
| F3.4 Sala en línea | Lote actual, puja vigente, últimas pujas, puja en dos pasos | Un postor aprobado puja y ve el resultado; uno no aprobado no ve el formulario |
| F3.5 Pantalla para la sala | Vista para proyectar, sin controles | Muestra lote, monto y últimas pujas sin acción del operador |
| F3.6 Robustez | Sondeo de respaldo, aviso de conexión inestable, desfase de reloj | Al cortar el canal, la sala sigue mostrando el estado actualizado |
| F3.7 Concurrencia | Script con 50 pujas paralelas | Las aceptadas forman una secuencia creciente y el monto vigente es el máximo |

## Fase 4 · Cierre y documentos

| Tarea | Qué incluye | Criterio de aceptación |
|---|---|---|
| F4.1 Pagos del postor | Registro de precio y comisión; saldo por inscripción | El saldo muestra lo adeudado menos los pagos verificados |
| F4.2 Gastos | Registro de gastos del remate | Un gasto reduce el saldo de la rendición |
| F4.3 Devolución de garantías | Marcar garantías como devueltas, por lote o de forma masiva | Los no ganadores quedan con la garantía devuelta y reciben el aviso |
| F4.4 Documentos | Acta, adjudicación y rendición de cuentas imprimibles | Cada documento muestra los datos del remate y se guarda como PDF desde el navegador |
| F4.5 Finalizar remate | Acción de finalizar | No se puede finalizar con un lote en puja |

## Fase 5 · Ampliación

No forma parte del primer entregable.

| Tarea | Qué incluye |
|---|---|
| F5.1 WhatsApp o SMS | Elección del proveedor e implementación de `ProveedorWhatsApp` |
| F5.2 Publicación en redes | Conexión de cuentas y publicación automática del aviso |
| F5.3 Visitas agendadas | Turnos de visita para inmuebles |
| F5.4 PDF automáticos | Generación de los cuatro documentos con `@react-pdf/renderer` |
| F5.5 Acceso de mandantes | Cuenta de solo lectura con el estado de sus bienes |
| F5.6 Facturación | Emisión de facturas y boletas |

## Recorrido de prueba extremo a extremo

Playwright ejecuta este recorrido sobre la base local:

1. El asistente inicia sesión y crea un remate publicado con un lote.
2. El postor se registra, confirma el correo en Mailpit y completa su perfil.
3. El postor se inscribe y sube sus documentos.
4. El asistente aprueba la inscripción.
5. El martillero inicia el remate y abre el lote.
6. El postor puja en un navegador.
7. El martillero registra una puja de sala mayor en otro navegador.
8. El postor ve la puja de sala en su pantalla.
9. El martillero adjudica y el detalle público muestra el resultado.
10. El asistente registra el pago y la rendición refleja el saldo.
