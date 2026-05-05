import { randomUUID } from "node:crypto"
import { Database } from "./database.js"
import { buildRoutePath } from './utils/build-route-path.js'

const database = new Database

export const routes = [
  {
    method: 'GET',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const { search } = req.query

      const tasks = database.select('tasks', search ? {
        title: search,
        description: search
      } : null)
      
      return res.end(JSON.stringify(tasks))
    }
  },
  {
    method: 'POST',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const { title, description } = req.body ?? {}

      if (!title) {
        return res.writeHead(400).end(JSON.stringify({
          error: 'O título é obrigatório.'
        }))
      }

      if (!description) {
        return res.writeHead(400).end(JSON.stringify({
          error: 'A descrição é obrigatória.'
        }))
      }

      const task = {
        id: randomUUID(),
        title,
        description,
        completed_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      database.insert('tasks', task)

      return res.writeHead(201).end()
    }
  },
  {
    method: 'PUT',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
      const { id } = req.params
      const { title, description } = req.body ?? {}

      if (!title) {
        return res.writeHead(400).end(JSON.stringify({
          error: 'O título é obrigatório.'
        }))
      }

      const exists = database.exists('tasks', id)

      if (!exists) {
        return res.writeHead(400).end(JSON.stringify({
          error: 'Registro informado não existe.'
        }))
      }

      const updatedTask = {
        title,
        updated_at: new Date().toISOString(),
      }

      if (description) {
        updatedTask.description = description
      }

      database.update('tasks', id, updatedTask)

      return res.writeHead(204).end()
    }
  },
  {
    method: 'PATCH',
    path: buildRoutePath('/tasks/:id/complete'),
    handler: (req, res) => {
      const { id } = req.params

      const exists = database.exists('tasks', id)

      if (!exists) {
        return res.writeHead(400).end(JSON.stringify({
          error: 'Registro informado não existe.'
        }))
      }

      database.update('tasks', id, {
        completed_at: new Date().toISOString(),
      })

      return res.writeHead(204).end()
    }
  },
  {
    method: 'DELETE',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
      const { id } = req.params

      const exists = database.exists('tasks', id)

      if (!exists) {
        return res.writeHead(400).end(JSON.stringify({
          error: 'Registro informado não existe.'
        }))
      }

      database.delete('tasks', id)

      return res.writeHead(204).end()
    }
  }
]