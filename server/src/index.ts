import express, { Request, Response, NextFunction } from 'express'
import { Todo } from 'shared/types'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

let todos: Todo[] = [
  { id: 1, text: 'Learn React', completed: false },
  {
    id: 2,
    text: 'Build a todo app',
    completed: true,
  },
  {
    id: 3,
    text: 'Style with Tailwind',
    completed: false,
  },
]
let nextId = 4

app.get('/api/todos', (req, res) => {
  try {
    res.json(todos)
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch todos.' })
  }
})

app.get('/api/todos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const todo = todos.find(t => t.id === id)

    if (!todo) {
      return res.status(400).json({ error: 'Todo not found.' })
    }

    res.json(todo)
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch todo.' })
  }
})

app.post('/api/todos', (req, res) => {
  try {
    const { text, completed = false } = req.body

    if (!text || text.trim() === '') {
      return res.status(400).json({ error: 'Todo text is required' })
    }

    const newTodo = {
      id: nextId++,
      text,
      completed,
      createdAt: new Date(),
      modifiedAt: new Date(),
    }

    todos.push(newTodo)
    res.status(201).json(newTodo)
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create todo.' })
  }
})

app.put('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id)
  let todoIndex = todos.findIndex(t => t.id === id)

  if (todoIndex === -1) {
    return res.status(400).json({ error: 'Todo not found.' })
  }

  const { text, completed } = req.body

  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'Todo text is required' })
  }

  const updatedTodo: Todo = {
    ...todos[todoIndex]!,
    text: text.trim(),
    completed,
  }

  todos[todoIndex] = updatedTodo
  res.json(updatedTodo)
})

app.delete('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id)
  const todo = todos.find(t => t.id === id)

  if (!todo) {
    return res.status(400).json({ error: 'Todo not found.' })
  }

  todos = todos.filter(t => t.id !== id)
  res.json({ message: 'Todo has need deleted.' })
})

app.get('/api/wordle', (req, res) => {
  res.status(200).json(words)
})

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.log(err.stack)
  res.status(500).json({ error: 'Something went wrong.' })
})

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' })
})

app.listen(PORT, () => {
  console.log(`Server running on port: ${PORT}`)
})

module.exports = app

const words = [
  'apple',
  'brick',
  'chair',
  'dream',
  'flame',
  'ghost',
  'heart',
  'juice',
  'knife',
  'light',
  'money',
  'night',
  'ocean',
  'peach',
  'quiet',
  'river',
  'stone',
  'table',
  'unity',
  'voice',
  'watch',
  'xylem',
  'yield',
  'zebra',
  'crisp',
  'lemon',
  'mango',
  'piano',
  'quilt',
  'storm',
  'angel',
  'bloom',
  'candy',
  'daisy',
  'eagle',
  'frost',
  'grape',
  'happy',
  'ivory',
  'jolly',
  'koala',
  'lucky',
  'magic',
  'noble',
  'olive',
  'pearl',
  'queen',
  'robin',
  'sunny',
  'tiger',
  'umbra',
  'vivid',
  'whale',
  'xenon',
  'young',
  'zesty',
  'acorn',
  'blush',
  'crown',
  'dodge',
  'ember',
  'flock',
  'giant',
  'honey',
  'index',
  'jumps',
  'karma',
  'layer',
  'melon',
  'novel',
  'onion',
  'pride',
  'quest',
  'rider',
  'sugar',
  'tulip',
  'urban',
  'viper',
  'wrist',
  'xerox',
  'yacht',
  'zonal',
  'arise',
  'beach',
  'cloud',
  'dance',
  'eager',
  'fairy',
  'globe',
  'honor',
  'ideal',
  'jewel',
  'kneel',
  'lemon',
  'mirth',
  'ninja',
  'orbit',
  'petal',
  'quick',
  'raven',
  'smile',
  'trust',
  'vowel',
]
