import { useState, useEffect, useCallback, useMemo } from 'react'
import type { Todo } from './todoTypes'
import * as todoService from './todoService'
import * as React from 'react'

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTodoText, setNewTodoText] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [filter, setFilter] = useState('all') // 'all', 'active', 'completed'

  useEffect(() => {
    todoService.getTodos().then(setTodos)
  }, [])

  // DON'T useCallback - not passed anywhere, just used inline
  const createTodo = async (text: string) => {
    if (!text) return

    todoService
      .createTodo({ text })
      .then(todo => setTodos(prev => [...prev, todo]))
      .catch(setError)
  }

  const updateTodo = async (todo: Todo) => {
    todoService
      .updateTodo(todo)
      .then(todo => setTodos(prev => prev.map(t => (t.id === todo.id ? todo : t))))
      .catch(setError)
  }

  const deleteTodo = useCallback(async (id: number) => {
    todoService
      .deleteTodo(id)
      .then(_success => setTodos(prev => prev.filter(t => t.id !== id)))
      .catch(setError)
  }, [])

  // DON'T useCallback - not passed anywhere
  const addTodo = async () => {
    if (newTodoText.trim()) {
      await createTodo(newTodoText)
      setNewTodoText('')
    }
  }

  // DO useCallback - passed to TodoItem children
  const toggleTodo = useCallback(
    async (id: number) => {
      const todo = todos.find(t => t.id === id)
      if (!todo) throw new Error('Todo not found, cannot toggle.')

      await updateTodo({ id, text: todo.text, completed: !todo.completed })
    },
    [todos]
  )

  // DO useCallback - passed to TodoItem children
  const editTodo = useCallback(
    async (id: number, text: string) => {
      if (!text) return

      const todo = todos.find(t => t.id === id)
      if (!todo) throw new Error('Todo not found, cannot toggle.')

      await updateTodo({ id, text, completed: todo.completed })
    },
    [todos]
  )

  // DO useCallback - passed to TodoItem children
  const handleDeleteTodo = useCallback(async (id: number) => {
    await deleteTodo(id)
  }, [])

  // DO useMemo - expensive calculation that changes with dependencies
  const filteredTodos = useMemo(() => {
    return todos.filter(todo => {
      if (filter === 'active') return !todo.completed
      if (filter === 'completed') return todo.completed
      return true
    })
  }, [todos, filter])

  // DON'T useMemo - simple calculation, overhead not worth it
  const activeTodosCount = todos.filter(todo => !todo.completed).length

  return (
    <div className="max-w-md mx-auto mt-8 bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
        <h1 className="text-2xl font-bold text-white text-center">Todo App</h1>
        {error && (
          <div className="text-center mt-2">
            <span className="text-red-200 text-sm">{error}</span>
          </div>
        )}
      </div>

      {/* Add Todo Form */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTodoText}
            onChange={e => setNewTodoText(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && addTodo()}
            placeholder="Add a new todo..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={addTodo}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
        <div className="flex gap-1">
          {['all', 'active', 'completed'].map(filterType => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`px-3 py-1 text-sm rounded-md capitalize transition-colors ${
                filter === filterType ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filterType}
            </button>
          ))}
        </div>
      </div>

      {/* Todo List */}
      <div className="max-h-80 overflow-y-auto">
        {filteredTodos.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            {filter === 'all' ? 'No todos yet' : `No ${filter} todos`}
          </div>
        ) : (
          filteredTodos.map(todo => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={toggleTodo}
              onDelete={handleDeleteTodo}
              onEdit={editTodo}
            />
          ))
        )}
      </div>

      {/* Footer */}
      {todos.length > 0 && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">
              {activeTodosCount} {activeTodosCount === 1 ? 'item' : 'items'} left
            </span>
            {todos.some(todo => todo.completed) && (
              <button className="text-red-500 hover:text-red-700 transition-colors">
                Clear completed
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

type TodoItemProps = {
  todo: Todo
  onToggle: (id: number) => Promise<void>
  onDelete: (id: number) => Promise<void>
  onEdit: (id: number, text: string) => Promise<void>
}

const TodoItem = React.memo(({ todo, onToggle, onDelete, onEdit }: TodoItemProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(todo.text)

  const handleSave = () => {
    if (editText.trim()) {
      onEdit(todo.id, editText.trim())
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditText(todo.text)
    setIsEditing(false)
  }

  return (
    <div className="px-6 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <div className="flex items-center gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(todo.id)}
          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
            todo.completed
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          {todo.completed && (
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </button>

        {/* Todo Text / Edit Input */}
        <div className="flex-1">
          {isEditing ? (
            <input
              type="text"
              value={editText}
              onChange={e => setEditText(e.target.value)}
              onKeyPress={e => {
                if (e.key === 'Enter') handleSave()
                if (e.key === 'Escape') handleCancel()
              }}
              onBlur={handleSave}
              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
          ) : (
            <span
              className={`${
                todo.completed ? 'line-through text-gray-500' : 'text-gray-800'
              } cursor-pointer`}
              onDoubleClick={() => setIsEditing(true)}
            >
              {todo.text}
            </span>
          )}
        </div>

        {!isEditing && (
          <div>
            <button
              onClick={() => setIsEditing(true)}
              className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
              title="Edit"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
            <button
              onClick={() => onDelete(todo.id)}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
              title="Delete"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" clipRule="evenodd" />
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Action Buttons */}
        {/* {!isEditing && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setIsEditing(true)}
              className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
              title="Edit"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
            <button
              onClick={() => onDelete(todo.id)}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
              title="Delete"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" clipRule="evenodd" />
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )} */}
      </div>
    </div>
  )
})
