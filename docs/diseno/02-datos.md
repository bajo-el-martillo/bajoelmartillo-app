# 02 · Modelo de datos

Todas las tablas viven en el esquema `public`, tienen RLS activado y se crean mediante migraciones en `supabase/migrations/`.

Convenciones:

- Identificadores `uuid` con `gen_random_uuid()`.
- Montos `numeric(18,2)`. Moneda `CLP` o `UF`.
- `creado_en timestamptz not null default now()` y `actualizado_en` mantenido por un disparador.
- Nombres en minúsculas y `snake_case`.
- Toda columna de clave foránea lleva índice.
- El RUT se guarda sin puntos, como `12345678-9`, y se valida con la función `rut_valido`.

## Enums

| Enum | Valores |
|---|---|
| `rol_miembro` | `martillero`, `asistente` |
| `estado_invitacion` | `pendiente`, `aceptada`, `expirada`, `revocada` |
| `tipo_mandante` | `persona`, `herencia`, `empresa`, `banco`, `aseguradora`, `municipio`, `aduana`, `fiscalia`, `otro` |
| `tipo_bien` | `inmueble`, `vehiculo`, `mueble`, `maquinaria`, `otro` |
| `tipo_remate` | `judicial`, `voluntario` |
| `moneda` | `CLP`, `UF` |
| `estado_remate` | `borrador`, `publicado`, `en_curso`, `en_pausa`, `finalizado`, `cancelado` |
| `estado_lote` | `pendiente`, `en_puja`, `adjudicado`, `desierto`, `postergado` |
| `estado_inscripcion` | `pendiente`, `aprobada`, `rechazada`, `retirada` |
| `origen_puja` | `online`, `sala` |
| `tipo_pago` | `garantia`, `precio`, `comision` |
| `metodo_pago` | `transferencia`, `cheque`, `efectivo`, `otro` |
| `estado_pago` | `pendiente`, `verificado`, `rechazado`, `devuelto` |
| `quien_paga_comision` | `postor`, `mandante` |
| `medio_aviso` | `sitio`, `diario`, `facebook`, `instagram`, `x`, `linkedin`, `otro` |
| `canal_notificacion` | `email`, `whatsapp` |
| `estado_notificacion` | `pendiente`, `enviada`, `fallida` |

El evento de una notificación es un texto con uno de estos valores: `inscripcion_recibida`, `inscripcion_aprobada`, `inscripcion_rechazada`, `recordatorio_24h`, `recordatorio_1h`, `remate_modificado`, `adjudicacion`, `garantia_devuelta`.

## Relaciones

```text
oficinas 1─n miembros_oficina n─1 auth.users
oficinas 1─n invitaciones
oficinas 1─n mandantes
oficinas 1─n bienes
oficinas 1─n remates n─1 mandantes
remates 1─n lotes n─1 bienes
remates 1─n inscripciones
lotes 1─n pujas n─1 inscripciones
remates 1─n pagos
remates 1─n gastos
remates 1─n avisos_remate
```

## Tablas

### oficinas

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `nombre` | text | Obligatorio |
| `slug` | text | Único |
| `rut` | text | Validado |
| `direccion` | text | |
| `telefono` | text | |
| `email` | text | Correo que recibe los avisos de la oficina |
| `logo_url` | text | |
| `creado_en`, `actualizado_en` | timestamptz | |

### miembros_oficina

| Columna | Tipo | Reglas |
|---|---|---|
| `oficina_id` | uuid | Referencia a `oficinas`, clave primaria compuesta |
| `usuario_id` | uuid | Referencia a `auth.users` con borrado en cascata, clave primaria compuesta |
| `rol` | rol_miembro | |
| `creado_en` | timestamptz | |

### invitaciones

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `oficina_id` | uuid | Referencia a `oficinas` |
| `email` | text | Correo al que se invita |
| `rol` | rol_miembro | |
| `token` | uuid | Único. Se genera con `gen_random_uuid()` |
| `estado` | estado_invitacion | Inicia en `pendiente` |
| `expira_en` | timestamptz | Siete días después de crearse |
| `creado_por` | uuid | Referencia a `auth.users` |
| `creado_en` | timestamptz | |

### perfiles

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Referencia a `auth.users` con borrado en cascata, clave primaria |
| `email` | text | Copiado de Auth al registrarse |
| `nombre`, `apellido` | text | |
| `telefono` | text | Formato internacional, por ejemplo `+56912345678` |
| `rut` | text | Único y validado. Nulo hasta completar el perfil |
| `acepta_whatsapp` | boolean | Por defecto falso |
| `creado_en`, `actualizado_en` | timestamptz | |

### mandantes

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `oficina_id` | uuid | Referencia a `oficinas` |
| `tipo` | tipo_mandante | |
| `nombre` | text | Obligatorio |
| `rut` | text | Validado, opcional |
| `contacto_nombre`, `contacto_email`, `contacto_telefono` | text | |
| `direccion` | text | |
| `creado_en`, `actualizado_en` | timestamptz | |

### bienes

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `oficina_id` | uuid | Referencia a `oficinas` |
| `tipo` | tipo_bien | |
| `titulo` | text | Obligatorio |
| `descripcion` | text | |
| `direccion`, `comuna`, `region` | text | |
| `atributos` | jsonb | Por defecto `{}`. Se valida en el servidor según el tipo |
| `imagenes` | text[] | Rutas en el bucket `bienes`, en orden. Por defecto vacío |
| `notas_internas` | text | Solo para la oficina |
| `creado_en`, `actualizado_en` | timestamptz | |

Atributos por tipo, validados con Zod:

| Tipo | Claves |
|---|---|
| `inmueble` | `rol_avaluo`, `superficie_util_m2`, `superficie_total_m2`, `dormitorios`, `banos`, `estacionamientos`, `anio_construccion`, `gastos_comunes`, `gravamenes`, `visita` |
| `vehiculo` | `patente`, `marca`, `modelo`, `anio`, `kilometraje`, `combustible`, `numero_motor`, `numero_chasis` |
| `mueble`, `maquinaria` | `marca`, `modelo`, `numero_serie`, `anio`, `estado_general` |
| `otro` | Libre |

### remates

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `oficina_id` | uuid | Referencia a `oficinas` |
| `mandante_id` | uuid | Referencia a `mandantes` |
| `tipo` | tipo_remate | |
| `titulo` | text | Obligatorio |
| `slug` | text | Único por oficina |
| `descripcion` | text | |
| `numero_expediente`, `tribunal` | text | Solo para remates judiciales |
| `fecha_hora` | timestamptz | Inicio del remate |
| `lugar_puja` | text | Dirección del acto |
| `moneda` | moneda | |
| `comision_pct` | numeric(5,2) | Entre 0 y 100 |
| `quien_paga_comision` | quien_paga_comision | Por defecto `postor` |
| `garantia_monto` | numeric(18,2) | Nulo si el remate no exige garantía |
| `bases_texto` | text | Contenido de las bases |
| `bases_archivo` | text | Ruta del PDF adjunto en `privados` |
| `estado` | estado_remate | Inicia en `borrador` |
| `publicado_en` | timestamptz | |
| `creado_por` | uuid | Referencia a `auth.users` |
| `creado_en`, `actualizado_en` | timestamptz | |

Índices: único en (`oficina_id`, `slug`); (`oficina_id`, `estado`); (`oficina_id`, `fecha_hora`); parcial en (`fecha_hora`) para los estados visibles al público.

### lotes

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `remate_id` | uuid | Referencia a `remates` |
| `bien_id` | uuid | Referencia a `bienes` |
| `numero` | integer | Orden dentro del remate. Único por remate |
| `avaluo` | numeric(18,2) | |
| `base` | numeric(18,2) | Obligatorio y mayor que cero |
| `incremento_minimo` | numeric(18,2) | Opcional |
| `estado` | estado_lote | Inicia en `pendiente` |
| `monto_actual` | numeric(18,2) | Puja vigente. Nulo sin pujas. Lo mantiene `registrar_puja` |
| `ultima_puja_en` | timestamptz | |
| `adjudicado_a_inscripcion_id` | uuid | Referencia a `inscripciones` |
| `monto_adjudicado` | numeric(18,2) | |
| `adjudicado_en` | timestamptz | |

Un índice único parcial en (`remate_id`) con condición `estado = 'en_puja'` impide dos lotes abiertos en el mismo remate.

### inscripciones

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `remate_id` | uuid | Referencia a `remates` |
| `usuario_id` | uuid | Referencia a `auth.users`. Nulo solo en postores de sala |
| `numero_postor` | integer | Asignado por disparador, correlativo por remate. Es el alias público |
| `nombre_completo`, `rut`, `telefono`, `email` | text | Copia de los datos del postor al momento de inscribirse |
| `estado` | estado_inscripcion | Inicia en `pendiente` |
| `garantia_monto` | numeric(18,2) | |
| `doc_identidad_path`, `comprobante_garantia_path` | text | Rutas en el bucket `privados` |
| `motivo_rechazo` | text | |
| `revisado_por` | uuid | Referencia a `auth.users` |
| `revisado_en` | timestamptz | |
| `creado_en`, `actualizado_en` | timestamptz | |

Restricciones: únicos en (`remate_id`, `usuario_id`), (`remate_id`, `rut`) y (`remate_id`, `numero_postor`).

### pujas

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `lote_id` | uuid | Referencia a `lotes` |
| `inscripcion_id` | uuid | Referencia a `inscripciones` |
| `monto` | numeric(18,2) | Mayor que cero |
| `origen` | origen_puja | |
| `registrada_por` | uuid | Usuario que la ingresó: el postor o el martillero |
| `clave_idempotencia` | uuid | Único |
| `anulada` | boolean | Por defecto falso |
| `motivo_anulacion` | text | |
| `creada_en` | timestamptz | Fecha y hora del servidor |

Solo admite inserciones. Nadie la actualiza ni la borra, salvo la marca de anulación hecha por `anular_puja`. Índices: (`lote_id`, `creada_en`); (`inscripcion_id`); parcial en (`lote_id`, `monto`) para pujas no anuladas.

### pagos

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `oficina_id` | uuid | Referencia a `oficinas` |
| `remate_id` | uuid | Referencia a `remates` |
| `inscripcion_id` | uuid | Referencia a `inscripciones`. Nula cuando el pago no es de un postor |
| `tipo` | tipo_pago | |
| `monto` | numeric(18,2) | Mayor que cero |
| `moneda` | moneda | |
| `fecha` | date | |
| `metodo` | metodo_pago | |
| `comprobante_path` | text | Ruta en el bucket `privados` |
| `estado` | estado_pago | Inicia en `pendiente` |
| `notas` | text | |
| `registrado_por` | uuid | Referencia a `auth.users` |
| `devuelto_en` | timestamptz | Solo para garantías devueltas |
| `creado_en`, `actualizado_en` | timestamptz | |

### gastos

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `remate_id` | uuid | Referencia a `remates` |
| `concepto` | text | Obligatorio |
| `monto` | numeric(18,2) | Mayor que cero |
| `moneda` | moneda | |
| `fecha` | date | |
| `comprobante_path` | text | Ruta en el bucket `privados` |
| `registrado_por` | uuid | Referencia a `auth.users` |
| `creado_en` | timestamptz | |

### avisos_remate

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `remate_id` | uuid | Referencia a `remates` |
| `medio` | medio_aviso | |
| `url` | text | |
| `publicado_en` | timestamptz | |
| `creado_por` | uuid | Referencia a `auth.users` |

### notificaciones

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | uuid | Clave primaria |
| `oficina_id` | uuid | Referencia a `oficinas` |
| `destinatario_usuario_id` | uuid | Referencia a `auth.users`. Nulo para correos de la oficina |
| `canal` | canal_notificacion | |
| `evento` | text | Ver la lista de eventos |
| `destinatario` | text | Correo o teléfono |
| `clave_dedupe` | text | Identifica el motivo del aviso: la inscripción, el lote o el remate. Evita duplicados |
| `datos` | jsonb | Incluye `remate_id` |
| `estado` | estado_notificacion | Inicia en `pendiente` |
| `intentos` | integer | Por defecto 0 |
| `ultimo_error` | text | |
| `creado_en`, `enviada_en` | timestamptz | |

Índice único en (`evento`, `destinatario`, `clave_dedupe`). Índice parcial en (`creado_en`) para estados `pendiente` y `fallida`.

### auditoria

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | bigint | Identidad, clave primaria |
| `oficina_id` | uuid | Referencia a `oficinas` |
| `actor_usuario_id` | uuid | Referencia a `auth.users` |
| `accion` | text | Por ejemplo `lote_adjudicado` |
| `entidad`, `entidad_id` | text | |
| `datos` | jsonb | Estado anterior y nuevo |
| `creada_en` | timestamptz | |

Solo se inserta. Registra cada cambio de estado de remates y lotes, cada anulación y cada cambio en pagos.

## Funciones auxiliares

```sql
create or replace function public.es_miembro(p_oficina_id uuid)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.miembros_oficina
    where oficina_id = p_oficina_id and usuario_id = (select auth.uid())
  );
$$;

create or replace function public.rol_en_oficina(p_oficina_id uuid)
returns text
language sql
security definer
set search_path = ''
stable
as $$
  select rol::text from public.miembros_oficina
  where oficina_id = p_oficina_id and usuario_id = (select auth.uid());
$$;
```

`rut_valido(text)` aplica el algoritmo del dígito verificador chileno. La misma lógica existe en TypeScript en `lib/utils.ts`.

## Funciones RPC

Todas se declaran con `security definer` y `set search_path = ''`.

| Función | Quién llama | Qué hace |
|---|---|---|
| `registrar_puja(p_lote_id, p_inscripcion_id, p_monto, p_origen, p_clave_idempotencia)` | Postor aprobado (origen `online`) o martillero (origen `sala`) | Valida y guarda una puja |
| `anular_puja(p_puja_id, p_motivo)` | Martillero | Marca una puja como anulada y recalcula el monto vigente |
| `abrir_lote(p_lote_id)` | Martillero | Pone el lote en `en_puja` |
| `suspender_lote(p_lote_id)` | Martillero | Devuelve el lote a `pendiente` |
| `adjudicar_lote(p_lote_id, p_monto_esperado)` | Martillero | Adjudica a la puja válida más alta |
| `declarar_desierto_lote(p_lote_id)` | Martillero | Marca el lote como desierto |
| `reabrir_lote(p_lote_id, p_motivo)` | Martillero | Devuelve un lote resuelto a `en_puja` |
| `iniciar_remate(p_remate_id)` | Martillero | `publicado` a `en_curso` |
| `pausar_remate(p_remate_id)`, `reanudar_remate(p_remate_id)` | Martillero | Alterna entre `en_curso` y `en_pausa` |
| `finalizar_remate(p_remate_id)` | Martillero | Pasa a `finalizado` si no quedan lotes abiertos |
| `cancelar_remate(p_remate_id, p_motivo)` | Martillero o asistente | Pasa a `cancelado` |
| `aceptar_invitacion(p_token uuid)` | Usuario con sesión cuyo correo verificado coincide con la invitación | Crea el miembro con el rol invitado y marca la invitación como aceptada |
| `quitar_miembro(p_oficina_id, p_usuario_id)` | Martillero | Quita a un miembro. No permite quitarse a sí mismo ni dejar la oficina sin martilleros |
| `crear_postor_sala(p_remate_id, p_nombre, p_rut, p_telefono, p_garantia_monto)` | Martillero o asistente | Crea una inscripción sin usuario, ya aprobada |
| `registrar_notificacion(p_oficina_id, p_usuario_id, p_canal, p_evento, p_destinatario, p_clave_dedupe, p_datos)` | Solo disparadores y funciones de la base | Agrega una fila a la bandeja de salida. Si ya existe una con el mismo evento, destinatario y clave, no hace nada |
| `estado_sala(p_remate_id)` | Cualquiera | Devuelve el estado del remate, sus lotes, el lote actual, las últimas 20 pujas y, si quien llama es postor aprobado, su inscripción |
| `fecha_servidor()` | Cualquiera | Devuelve `now()`, para calcular el desfase del reloj del navegador |

Reglas comunes:

- Cada función comprueba el rol con `rol_en_oficina` antes de actuar.
- Las que cambian el estado bloquean la fila afectada con `select ... for update`.
- Cada cambio de estado escribe una fila en `auditoria`.
- Los rechazos se lanzan con `raise exception '<CODIGO>' using errcode = 'P0001'`. PostgREST los devuelve con HTTP 400 y el código en `message`.

### registrar_puja

```sql
create or replace function public.registrar_puja(
  p_lote_id uuid,
  p_inscripcion_id uuid,
  p_monto numeric(18,2),
  p_origen public.origen_puja,
  p_clave_idempotencia uuid
)
returns public.pujas
language plpgsql
security definer
set search_path = ''
set statement_timeout = '5s'
as $$
declare
  v_puja public.pujas;
  v_lote public.lotes;
  v_remate public.remates;
  v_inscripcion public.inscripciones;
  v_minimo numeric(18,2);
  v_oficina_id uuid;
begin
  -- Un reintento con la misma clave devuelve la puja ya guardada.
  select * into v_puja from public.pujas
  where clave_idempotencia = p_clave_idempotencia;
  if found then
    select r.oficina_id into v_oficina_id
    from public.lotes l
    join public.remates r on r.id = l.remate_id
    where l.id = v_puja.lote_id;

    if v_puja.registrada_por is distinct from (select auth.uid())
       and (select public.rol_en_oficina(v_oficina_id)) is distinct from 'martillero' then
      raise exception 'NO_AUTORIZADO' using errcode = 'P0001';
    end if;
    return v_puja;
  end if;

  -- Un candado por lote ordena las pujas de sala y las en línea.
  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found then
    raise exception 'LOTE_NO_EXISTE' using errcode = 'P0001';
  end if;

  select * into v_remate from public.remates where id = v_lote.remate_id;
  if v_remate.estado <> 'en_curso' or v_lote.estado <> 'en_puja' then
    raise exception 'LOTE_CERRADO' using errcode = 'P0001';
  end if;

  select * into v_inscripcion from public.inscripciones where id = p_inscripcion_id;
  if not found or v_inscripcion.remate_id <> v_remate.id
     or v_inscripcion.estado <> 'aprobada' then
    raise exception 'POSTOR_NO_HABILITADO' using errcode = 'P0001';
  end if;

  if p_origen = 'online' then
    if v_inscripcion.usuario_id is null
       or v_inscripcion.usuario_id <> (select auth.uid()) then
      raise exception 'NO_AUTORIZADO' using errcode = 'P0001';
    end if;
  elsif p_origen = 'sala' then
    if (select public.rol_en_oficina(v_remate.oficina_id)) is distinct from 'martillero' then
      raise exception 'NO_AUTORIZADO' using errcode = 'P0001';
    end if;
  else
    raise exception 'ORIGEN_INVALIDO' using errcode = 'P0001';
  end if;

  if p_monto <= 0 then
    raise exception 'MONTO_INVALIDO' using errcode = 'P0001';
  end if;

  v_minimo := case
    when v_lote.monto_actual is null then v_lote.base
    else v_lote.monto_actual + coalesce(
      v_lote.incremento_minimo,
      case v_remate.moneda when 'CLP' then 1 else 0.01 end
    )
  end;
  if p_monto < v_minimo then
    raise exception 'MONTO_INSUFICIENTE' using errcode = 'P0001',
      detail = v_minimo::text;
  end if;

  if exists (
    select 1 from public.pujas
    where inscripcion_id = v_inscripcion.id and creada_en > now() - interval '1 second'
  ) then
    raise exception 'PUJA_MUY_RAPIDA' using errcode = 'P0001';
  end if;

  begin
    insert into public.pujas
      (lote_id, inscripcion_id, monto, origen, registrada_por, clave_idempotencia)
    values
      (v_lote.id, v_inscripcion.id, p_monto, p_origen, (select auth.uid()), p_clave_idempotencia)
    returning * into v_puja;
  exception when unique_violation then
    -- Dos reintentos con la misma clave llegaron a la vez: se devuelve la primera.
    select * into v_puja from public.pujas
    where clave_idempotencia = p_clave_idempotencia;
    return v_puja;
  end;

  update public.lotes
  set monto_actual = p_monto, ultima_puja_en = now()
  where id = v_lote.id;

  return v_puja;
end;
$$;
```

### adjudicar_lote

```sql
create or replace function public.adjudicar_lote(
  p_lote_id uuid,
  p_monto_esperado numeric(18,2)
)
returns public.lotes
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lote public.lotes;
  v_remate public.remates;
  v_ganadora public.pujas;
begin
  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found then
    raise exception 'LOTE_NO_EXISTE' using errcode = 'P0001';
  end if;

  select * into v_remate from public.remates where id = v_lote.remate_id;
  if (select public.rol_en_oficina(v_remate.oficina_id)) is distinct from 'martillero' then
    raise exception 'NO_AUTORIZADO' using errcode = 'P0001';
  end if;
  if v_remate.estado <> 'en_curso' or v_lote.estado <> 'en_puja' then
    raise exception 'LOTE_CERRADO' using errcode = 'P0001';
  end if;
  if v_lote.monto_actual is distinct from p_monto_esperado then
    raise exception 'MONTO_CAMBIO' using errcode = 'P0001';
  end if;

  select * into v_ganadora from public.pujas
  where lote_id = v_lote.id and not anulada
  order by monto desc, creada_en
  limit 1;
  if not found then
    raise exception 'SIN_PUJAS' using errcode = 'P0001';
  end if;

  update public.lotes set
    estado = 'adjudicado',
    adjudicado_a_inscripcion_id = v_ganadora.inscripcion_id,
    monto_adjudicado = v_ganadora.monto,
    adjudicado_en = now()
  where id = v_lote.id
  returning * into v_lote;

  insert into public.auditoria
    (oficina_id, actor_usuario_id, accion, entidad, entidad_id, datos)
  values
    (v_remate.oficina_id, (select auth.uid()), 'lote_adjudicado', 'lotes', v_lote.id::text,
     jsonb_build_object('inscripcion_id', v_ganadora.inscripcion_id,
                        'monto', v_ganadora.monto));

  return v_lote;
end;
$$;
```

Si el monto no coincide, la consola vuelve a pedir el estado con `estado_sala` y muestra los datos nuevos.

## Disparadores

| Disparador | Tabla y momento | Qué hace |
|---|---|---|
| `perfiles_al_crear_usuario` | `auth.users`, después de insertar | Crea la fila en `perfiles` |
| `numero_postor_al_inscribir` | `inscripciones`, antes de insertar | Bloquea el remate y asigna el siguiente `numero_postor` |
| `pujas_aviso` | `pujas`, después de insertar | Envía el evento `puja_nueva` a la sala |
| `pujas_aviso_anulacion` | `pujas`, después de actualizar `anulada` | Envía `puja_anulada` |
| `lotes_aviso` | `lotes`, después de actualizar estado o monto | Envía `lote_actualizado` |
| `remates_aviso` | `remates`, después de actualizar estado | Envía `remate_actualizado` |
| `lotes_notifica_adjudicacion` | `lotes`, después de actualizar a `adjudicado` | Registra la notificación `adjudicacion` para el ganador |
| `actualizado_en` | Todas las tablas con esa columna, antes de actualizar | Fija `actualizado_en = now()` |

Ejemplo del aviso de puja:

```sql
create or replace function public.aviso_puja()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_remate_id uuid;
  v_numero_postor integer;
begin
  select l.remate_id into v_remate_id from public.lotes l where l.id = new.lote_id;
  select i.numero_postor into v_numero_postor from public.inscripciones i where i.id = new.inscripcion_id;

  perform realtime.send(
    jsonb_build_object(
      'lote_id', new.lote_id,
      'puja_id', new.id,
      'monto', new.monto,
      'origen', new.origen,
      'numero_postor', v_numero_postor,
      'creada_en', new.creada_en
    ),
    'puja_nueva',
    'remate:' || v_remate_id::text,
    true
  );
  return new;
end;
$$;

create trigger pujas_aviso
  after insert on public.pujas
  for each row execute function public.aviso_puja();
```

## Políticas de seguridad

### Ayudantes usados en las políticas

Estados visibles al público: `publicado`, `en_curso`, `en_pausa` y `finalizado`.

En las políticas, las llamadas a funciones van dentro de un `select`.

### Resumen por tabla

| Tabla | Leer | Escribir |
|---|---|---|
| `oficinas` | Público: filas de oficinas con remates visibles. Miembros: la suya | Martillero: actualizar la suya |
| `miembros_oficina` | Miembros de la oficina | Solo mediante `aceptar_invitacion` y `quitar_miembro` |
| `invitaciones` | Miembros | Martillero: crear y revocar |
| `perfiles` | Solo el dueño | Solo el dueño |
| `mandantes` | Miembros | Miembros |
| `bienes` | Público: bienes de remates visibles, sin `notas_internas`. Miembros: todos los suyos | Miembros |
| `remates` | Público: estados visibles. Miembros: todos los de su oficina | Miembros, solo entre `borrador` y `publicado`. Los demás estados pasan por funciones RPC |
| `lotes` | Público: de remates visibles. Miembros: todos | Solo mediante funciones RPC |
| `inscripciones` | El propio postor y los miembros de la oficina | Postor: crear la suya en `pendiente`. Miembros: revisar |
| `pujas` | Público: de remates visibles. Postor: las suyas | Solo `registrar_puja` y `anular_puja` |
| `pagos` | Miembros. Postor: los de su inscripción | Miembros |
| `gastos`, `avisos_remate`, `auditoria` | Miembros | Miembros, salvo `auditoria`, que solo se inserta desde funciones |
| `notificaciones` | Miembros | Solo `registrar_notificacion` |

Reglas particulares:

- Inserción en `inscripciones`: `usuario_id` debe ser `(select auth.uid())`, el estado debe ser `pendiente` y el usuario no debe ser miembro de la oficina del remate.
- Revisión en `inscripciones`: un miembro puede cambiar `estado`, `motivo_rechazo`, `revisado_por` y `revisado_en`.
- `pujas`, `auditoria` y `notificaciones`: revocar `insert`, `update` y `delete` a `anon` y `authenticated`.

### Sala de tiempo real

```sql
create policy "lectura_de_salas_de_remate"
on realtime.messages
for select
to anon, authenticated
using ((select realtime.topic()) ~ '^remate:[0-9a-f-]{36}$');
```

No se crean políticas de escritura en `realtime.messages`.

### Storage

| Bucket | Operación | Política |
|---|---|---|
| `bienes` | Leer | Cualquiera |
| `bienes` | Escribir y borrar | Miembros de la oficina, cuando la primera carpeta de la ruta es su `oficina_id` |
| `privados` | Escribir | Un postor, en `inscripciones/<id>/` de una inscripción suya. Un miembro, cuando `remates/<id>`, `pagos/<id>` o `gastos/<id>` pertenece a un registro de su oficina |
| `privados` | Leer | El dueño de la inscripción y los miembros de la oficina, según la carpeta. El PDF de bases lo firma el servidor con la clave secreta, tras comprobar que el remate está visible al público |

La primera carpeta de una ruta se obtiene con `(storage.foldername(name))[1]`.

## Buckets

| Bucket | Público | Límite | Tipos |
|---|---|---|---|
| `bienes` | Sí | 10 MB | JPG, PNG, WebP |
| `privados` | No | 10 MB | JPG, PNG, WebP, PDF |

## Seed

`supabase/seed.sql` crea:

1. Una oficina de prueba.
2. Una invitación pendiente de martillero para un correo de prueba.
3. Un mandante, tres bienes de distinto tipo y un remate publicado con tres lotes.
4. Dos postores de prueba con sus perfiles completos.

El seed usa correos de prueba. La primera invitación real se crea en el proyecto remoto con el script `scripts/crear-invitacion.mts <correo>`, que usa `SUPABASE_SECRET_KEY` y no se despliega.

## Migraciones

- Una migración por cambio, creada con `supabase migration new <nombre>`.
- No editar una migración ya aplicada al proyecto remoto.
- Postgres no permite usar un valor nuevo de un enum dentro de la misma transacción en que se agregó. Agregarlo en una migración separada que solo ejecute `alter type ... add value`.
