# Flujo «codificar y revisar» — tus modelos

El flujo `/flujo` usa dos **roles fijos** (`codificador` y `revisor`) y dos **modelos elegidos por cada persona**. Los modelos van en un archivo local que **no se sube al repo** (está en `.gitignore`).

## Tu archivo de modelos

Copiá `.agents/flujo.modelos.ejemplo.json` a `.agents/flujo.modelos.local.json` y poné tus dos modelos:

```json
{
  "codificador": "openai/gpt-5.2",
  "revisor": "openai/gpt-6.1-sol"
}
```

- `codificador` → un modelo **ligero** (rápido y barato).
- `revisor` → un modelo **pesado** (el más potente que tengas).

> Los ids de arriba son solo ejemplos. Reemplazalos por los que te muestre tu herramienta (ver abajo).

## Formato del id según tu herramienta

| Herramienta | Formato | Ejemplo |
|---|---|---|
| OpenCode | `provider/model` | `openai/gpt-6.1-sol`, `anthropic/claude-sonnet-5-5` |
| Claude Code | alias del modelo | `haiku`, `sonnet`, `opus`, `fable` |
| Command Code | el id de `cmd --list-models` | el que aparezca en la lista |

Dónde ver los ids exactos:

- OpenCode: `/models`
- Claude Code: `/model`
- Command Code: `cmd --list-models`

## Sin archivo

Si `.agents/flujo.modelos.local.json` no existe, `/flujo` te pregunta tus dos modelos la primera vez y lo crea solo.
