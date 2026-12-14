## ADDED Requirements

### Requirement: Borrado de una tarea

El sistema SHALL borrar de forma definitiva una tarea al recibir `DELETE /api/v1/tasks/:id`, respondiendo `204` sin cuerpo. SHALL permitirlo a cualquier cuenta con sesión, sea o no la responsable de esa tarea, y SHALL responder `401` sin borrar nada cuando falte un token válido.

#### Scenario: Borrar una tarea existente

- **WHEN** se envía `DELETE /api/v1/tasks/:id` de una tarea existente con un token válido
- **THEN** la respuesta es `204` sin cuerpo, esa tarea deja de existir y las demás siguen como estaban

#### Scenario: Borrar una tarea de otra persona

- **WHEN** una cuenta borra una tarea cuyo responsable es otra
- **THEN** se borra igual que una propia, sin exigir ningún permiso adicional

#### Scenario: Tarea que no existe

- **WHEN** se envía el borrado de una tarea que no existe o que ya se ha borrado
- **THEN** la respuesta es `404`

#### Scenario: Borrar sin haber entrado

- **WHEN** se envía el borrado sin cabecera `Authorization` válida
- **THEN** la respuesta es `401` y la tarea sigue existiendo
