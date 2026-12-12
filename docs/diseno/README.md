# Diseño de Bajo el Martillo

Diseño de la aplicación para que otro agente la codifique sin volver a tomar decisiones de arquitectura. Se basa en `diagrama.jpg` y en las respuestas del dueño del producto.

## Cómo usar estos documentos

| Documento | Contenido |
|---|---|
| [01-arquitectura.md](./01-arquitectura.md) | Stack, reglas de dónde vive cada cosa, flujos, puja híbrida, tiempo real, notificaciones, seguridad, despliegue y pruebas |
| [02-datos.md](./02-datos.md) | Enums, tablas, políticas de seguridad, funciones RPC, disparadores y buckets de Storage |
| [03-backlog.md](./03-backlog.md) | Fases, tareas y criterios de aceptación |
| [04-progreso.md](./04-progreso.md) | Estado de cada tarea del backlog, en orden de ejecución |

Orden de lectura: este archivo, luego 01, 02 y 03; 04 se consulta y actualiza al avanzar.

## Cómo avanzar el plan

Las tareas se hacen **de a una, en el orden de 04-progreso**. El flujo `/flujo` (definido para OpenCode, Claude Code y Command Code) codifica y revisa una tarea:

- `/flujo` **sin argumentos** toma la primera tarea marcada `[ ]` de `04-progreso.md` y, si la revisión aprueba, la marca `[x]`.
- `/flujo F0.2 Conexión a Supabase` toma una tarea concreta.

El flujo no commitea: cada tarea terminada y aprobada se revisa, se commitea y se abre como PR contra `main` antes de pasar a la siguiente.

Prompt sugerido para el agente que codifica:

```text
Lee docs/diseno/ completo (README, 01-arquitectura, 02-datos y 03-backlog) y codifica
la aplicación siguiendo ese diseño. Avanza fase por fase en el orden de 03-backlog y no
pases a la siguiente hasta que los criterios de aceptación de la actual se cumplan.
Instala las herramientas que falten y usa las credenciales locales ya disponibles.
No cambies el modelo de datos ni los nombres definidos; si algo del diseño no funciona,
detente y explica el problema con la evidencia. No hagas commits ni despliegues sin que
te lo pida.
```

## Producto

Bajo el Martillo es la plataforma web de una oficina de martillero público en Chile. La oficina publica remates judiciales y voluntarios, revisa a los postores, dirige el día del remate con postores en la sala y conectados por internet, y deja registrado todo lo que se cobra y se entrega.

La primera versión sirve al **martillero**, a su **equipo** y a los **postores**. Los mandantes no tienen cuenta: se registran sus datos y reciben los documentos por correo.

### Cómo entra el diagrama en la app

| Caja del diagrama | Papel en la app |
|---|---|
| Martillero público | Usuario interno con la consola de puja y la administración de remates |
| Compradores (postores) | Usuarios que se registran, se inscriben y pujan |
| Mandantes | Registro de datos, asociado a cada remate; no inicia sesión |
| Tribunales | Datos del expediente y del tribunal en cada remate judicial; sin integración |
| Economía y Cortes | Solo el RUT y el nombre de la oficina; sin integración |
| SII | Fuera del alcance: no se emiten facturas ni boletas |
| Dicrep (Tía Rica) | Fuera del alcance: es otro canal de remates |
| Medios | Registro de en qué medios se publicó el aviso |
| Logística, Registro Civil y Conservador | Trámites externos; la app solo guarda los datos del bien |

### Fuera de la primera versión

Facturación ante el SII, pagos con pasarela, acceso de mandantes, integraciones con tribunales, publicación automática en redes, avisos por WhatsApp o SMS y generación automática de PDF. Las tres últimas están previstas como ampliación (fase 5 del backlog).

## Decisiones tomadas

| Decisión | Motivo |
|---|---|
| Next.js 15 con App Router sobre Netlify, con `@netlify/plugin-nextjs` | Es el boilerplate existente. El runtime de Netlify convierte páginas, rutas, Server Actions, middleware e ISR en funciones y usa su CDN de imágenes |
| Supabase como única base de datos, con el proyecto ya creado | El dueño ya tiene el proyecto vacío. Netlify Database exige un plan por créditos y el sitio está en el plan gratuito |
| Una sola función de Postgres registra cada puja | La puja híbrida necesita que las pujas de sala y las online se ordenen en un solo lugar, sin que dos iguales se acepten a la vez |
| La puja viaja del navegador a Supabase sin pasar por Netlify | Menos latencia en el momento crítico y los despliegues no la interrumpen |
| Tiempo real con Broadcast disparado desde la base, en un canal privado de solo lectura | Supabase recomienda Broadcast cuando hay muchos espectadores. Al ser de solo lectura, nadie puede inyectar pujas falsas |
| Modelo de datos preparado para varias oficinas, operando con una | Cambiar esto después es costoso; hacerlo ahora solo agrega una columna y sus políticas |
| Roles internos: martillero y asistente | Es la respuesta del dueño. El martillero configura la oficina y dirige la puja; el asistente hace todo lo demás |
| Los pagos solo se registran | El dueño decidió no cobrar por la app |
| La oficina recibe un correo por cada inscripción pendiente | Es el aviso mínimo para revisar a tiempo |
| Documentos como vistas listas para imprimir | Es la vía más confiable en Netlify sin instalar un navegador en una función. El PDF automático queda como ampliación |
| Tailwind CSS y shadcn/ui | Elección del dueño |

## Pendientes del dueño antes de codificar

1. **Correo transaccional.** Crear una cuenta en un proveedor con SMTP (por ejemplo Resend) y configurarla en Supabase, en Authentication > SMTP. Sin esto, Supabase solo envía correos a los miembros del equipo y con un límite muy bajo, así que ningún postor real podría confirmar su cuenta.
2. **Correo del primer martillero.** Se usa para crear la invitación inicial de la oficina.
3. **Google.** Crear el cliente OAuth en Google y cargar el identificador y la clave secreta en Supabase, en Authentication > Providers.
4. **Acceso a Supabase.** Iniciar sesión con la CLI (`supabase login`) en la máquina que codificará y tener a mano el identificador del proyecto.
5. **Acceso a Netlify.** Iniciar sesión con la CLI (`netlify login`) si el agente debe desplegar.
6. **Dominio y nombre del sitio** en Netlify.
7. **Vigencia legal de la puja online en remates judiciales.** Es una decisión del dueño con su asesoría legal. La app entrega historial inmutable de pujas con fecha y hora, pero no firma electrónica.
8. **Plan de Supabase.** Supabase avisa que puede pausar proyectos del plan gratuito con poca actividad durante 7 días. Para producción conviene el plan de pago.
9. **Confirmar las decisiones marcadas como revisables** en 01-arquitectura: documentos imprimibles en vez de PDF automático, WhatsApp y publicación automática en redes diferidas a la fase 5.

## Estado del repositorio

- Boilerplate de Next.js 15.5, React 19 y TypeScript estricto, sin lógica de negocio. `app/` solo tiene `layout.tsx`, `page.tsx` y `globals.css`.
- `netlify.toml` ya declara Node 22, `npm run build`, `.next` y `@netlify/plugin-nextjs` sin versión fija. Se conserva así.
- `.mcp.json` tiene credenciales de ejemplo. No se necesita para codificar: la CLI de Supabase basta. Si se completa, no debe quedar con el token en el repositorio.
