## Why

Las tareas que ya no tienen sentido se quedan en la lista para siempre. RF-12 y la historia E2-10 piden poder borrarlas.

## What Changes

- Nuevo `DELETE /api/v1/tasks/:id`: borrado definitivo, `204` sin cuerpo.

Fuera de alcance: la interfaz. La confirmación explícita de E2-10 (CA-4 a CA-7) queda sin construir, así que la historia no se cierra con este change.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `tasks`: se añade el borrado de una tarea.

## Impact

`TasksController`, `start/routes.ts`, `docs/api/openapi.json` y el README de la capability. Sin migraciones.
