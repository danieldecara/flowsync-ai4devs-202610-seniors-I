## Context

La API de tareas permite crear, leer y cambiar estado y fecha, pero no borrar.

## Goals / Non-Goals

**Goals:** borrar una tarea por la API. **Non-Goals:** interfaz, papelera, deshacer, permisos por responsable.

## Decisions

1. Borrado físico, sin columna de borrado lógico: el PRD no contempla papelera.
2. Sin comprobar responsable, igual que el estado y la fecha (roles planos).
3. Sin parámetro de confirmación: confirmar es cosa de la interfaz.

## Risks / Trade-offs

- [Cualquier cuenta registrada puede vaciar la lista, sin vuelta atrás] → Riesgo ya anotado en el PRD (PA-2, PA-10); no se mitiga aquí.

## Open Questions

Qué ve quien tiene abierta una tarea que otra persona borra (PA-8).
