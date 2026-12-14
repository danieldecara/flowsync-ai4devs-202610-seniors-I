import Task from '#models/task'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * Borrado de una tarea. Un test por scenario del requisito «Borrado de una
 * tarea» de `openspec/specs/tasks/spec.md`.
 */
test.group('Tasks | borrado', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function cuenta(client: any, email: string) {
    const user = await User.create({ fullName: 'Ada Lovelace', email, password: 'secreto123' })
    const login = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })

    return { user, token: login.body().data.token as string }
  }

  async function tareaDe(user: User) {
    return Task.create({ title: 'Revisar el informe', status: 'pending', assigneeId: user.id })
  }

  test('borrar una tarea responde 204 sin cuerpo y deja de existir', async ({ client, assert }) => {
    const { user, token } = await cuenta(client, 'ada@example.com')
    const tarea = await tareaDe(user)
    const otra = await tareaDe(user)

    const respuesta = await client
      .delete(`/api/v1/tasks/${tarea.id}`)
      .header('Authorization', `Bearer ${token}`)

    respuesta.assertStatus(204)
    assert.isEmpty(respuesta.text())
    assert.isNull(await Task.find(tarea.id))
    assert.isNotNull(await Task.find(otra.id))
  })

  test('se puede borrar la tarea de otra persona', async ({ client, assert }) => {
    const { user } = await cuenta(client, 'ada@example.com')
    const { token } = await cuenta(client, 'grace@example.com')
    const tarea = await tareaDe(user)

    const respuesta = await client
      .delete(`/api/v1/tasks/${tarea.id}`)
      .header('Authorization', `Bearer ${token}`)

    respuesta.assertStatus(204)
    assert.isNull(await Task.find(tarea.id))
  })

  test('borrar una tarea que ya no existe responde 404', async ({ client }) => {
    const { user, token } = await cuenta(client, 'ada@example.com')
    const tarea = await tareaDe(user)
    await tarea.delete()

    const respuesta = await client
      .delete(`/api/v1/tasks/${tarea.id}`)
      .header('Authorization', `Bearer ${token}`)

    respuesta.assertStatus(404)
  })

  test('un identificador que no es un entero no borra nada', async ({ client, assert }) => {
    const { user, token } = await cuenta(client, 'ada@example.com')
    const tarea = await tareaDe(user)

    const respuesta = await client
      .delete(`/api/v1/tasks/${tarea.id}.0`)
      .header('Authorization', `Bearer ${token}`)

    respuesta.assertStatus(404)
    assert.isNotNull(await Task.find(tarea.id))
  })

  test('borrar sin sesión responde 401 y la tarea sigue ahí', async ({ client, assert }) => {
    const { user } = await cuenta(client, 'ada@example.com')
    const tarea = await tareaDe(user)

    const respuesta = await client.delete(`/api/v1/tasks/${tarea.id}`)

    respuesta.assertStatus(401)
    assert.isNotNull(await Task.find(tarea.id))
  })
})
