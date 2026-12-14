import Task from '#models/task'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * `DELETE /api/v1/tasks/:id`. La spec viva todavía no tiene un requisito de
 * borrado: estos casos salen de RF-12 del PRD («cualquier tarea, propia o
 * ajena») y de las reglas comunes del resto del espacio (sesión y `404`).
 */
test.group('Tasks | borrado', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function cuenta(client: any, email: string) {
    const user = await User.create({ fullName: 'Ada Lovelace', email, password: 'secreto123' })
    const login = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })

    return { user, token: login.body().data.token as string }
  }

  test('borra la tarea y responde 204 sin cuerpo', async ({ client, assert }) => {
    const { user, token } = await cuenta(client, 'ada@example.com')
    const task = await Task.create({ title: 'Sobra', status: 'pending', assigneeId: user.id })
    const otra = await Task.create({ title: 'Se queda', status: 'pending', assigneeId: user.id })

    const response = await client
      .delete(`/api/v1/tasks/${task.id}`)
      .header('Authorization', `Bearer ${token}`)

    response.assertStatus(204)
    assert.isEmpty(response.text())
    assert.isNull(await Task.find(task.id))
    assert.isNotNull(await Task.find(otra.id))
  })

  test('se puede borrar una tarea ajena', async ({ client, assert }) => {
    const { user } = await cuenta(client, 'ada@example.com')
    const { token } = await cuenta(client, 'grace@example.com')
    const task = await Task.create({ title: 'De Ada', status: 'done', assigneeId: user.id })

    const response = await client
      .delete(`/api/v1/tasks/${task.id}`)
      .header('Authorization', `Bearer ${token}`)

    response.assertStatus(204)
    assert.isNull(await Task.find(task.id))
  })

  test('una tarea que no existe responde 404', async ({ client }) => {
    const { token } = await cuenta(client, 'ada@example.com')

    const response = await client
      .delete('/api/v1/tasks/999999')
      .header('Authorization', `Bearer ${token}`)

    response.assertStatus(404)
  })

  test('sin sesión responde 401 y la tarea sigue ahí', async ({ client, assert }) => {
    const { user } = await cuenta(client, 'ada@example.com')
    const task = await Task.create({ title: 'Intacta', status: 'pending', assigneeId: user.id })

    const response = await client.delete(`/api/v1/tasks/${task.id}`)

    response.assertStatus(401)
    assert.isNotNull(await Task.find(task.id))
  })
})
