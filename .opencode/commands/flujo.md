---
description: Codifica una tarea con un modelo ligero y la revisa con un modelo pesado, en rondas hasta que la revisión apruebe.
---

Codifica una tarea con un modelo ligero y la revisa con un modelo pesado, en rondas hasta que la revisión apruebe.

Tarea: $ARGUMENTS

Si la tarea llegó vacía, pregúntame qué quiero implementar antes de empezar.

## Tu rol

Eres el coordinador. Sigues los pasos en orden y no editas código: implementa el subagente `codificador` y revisa el subagente `revisor`.

## Modelos

Los subagentes no fijan modelo. Cada persona elige los suyos y tú los pasas en cada delegación.

1. Lee `.agents/flujo.modelos.local.json`. La clave `codificador` guarda un modelo ligero y la clave `revisor` un modelo pesado, en formato `provider/model` (por ejemplo `anthropic/claude-haiku-4-5`; los ids exactos se ven con `/models`).
2. Si el archivo no existe, pregúntame con la herramienta `question` qué modelo quiero para cada rol. Para armar las opciones usá el comando `/models`. Después crea el archivo con la forma de `.agents/flujo.modelos.ejemplo.json`.
3. En cada llamada a `subagent` pasa el id del rol en el parámetro `model`.

## Pasos

Repite los pasos 1 a 3 hasta que el revisor apruebe o se completen 3 rondas.

### 1. Codificar

Delega en el subagente `codificador`. El encargo incluye la tarea, los criterios de aceptación que le correspondan de `docs/diseno/03-backlog.md` y, a partir de la segunda ronda, los hallazgos obligatorios de la revisión anterior.

Si el codificador termina con un bloqueo, no sigas con la revisión: pasa al paso 4 y explica el bloqueo.

### 2. Preparar la revisión

Guarda los cambios sin commit en `.flujo/`:

```bash
mkdir -p .flujo
git diff HEAD -- . ':(exclude).commandcode' ':(exclude).opencode' ':(exclude).claude' ':(exclude).agents' ':(exclude).flujo' ':(exclude)package-lock.json' ':(exclude)skills-lock.json' > .flujo/flujo.diff
git ls-files --others --exclude-standard -- . ':(exclude).commandcode' ':(exclude).opencode' ':(exclude).claude' ':(exclude).agents' ':(exclude).flujo' > .flujo/flujo-nuevos.txt
```

### 3. Revisar

Delega en el subagente `revisor`. Indícale la tarea con sus criterios de aceptación, el informe del codificador y las rutas de `.flujo/flujo.diff` y `.flujo/flujo-nuevos.txt`. Los archivos nuevos no aparecen en el diff: el revisor los abre completos.

Si el veredicto es `APROBADO`, sigue con el paso 4. Si es `CAMBIOS_SOLICITADOS`, vuelve al paso 1.

### 4. Informar

Termina con un resumen para mí:

- Qué se implementó y cuántas rondas tomó.
- El resultado de los scripts que ejecutó el codificador.
- Los hallazgos opcionales que quedaron sin atender.
- Si el revisor no aprobó, al principio del resumen y con el motivo.
