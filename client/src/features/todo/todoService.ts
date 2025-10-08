import type { CreateTodo, Todo } from './todoTypes'

// const API_URL = '/api/todos' // proxy will forward to Express
// const API_BASE = process.env.REACT_APP_API_URL || '/api'
const API_URL = 'http://localhost:5000/api/todos'

export async function getTodos(): Promise<Todo[]> {
  const response = await fetch(API_URL)
  if (!response.ok) throw new Error('Failed to get todos.')
  return response.json()
}

export async function createTodo(todo: CreateTodo): Promise<Todo> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(todo),
  })

  if (!response.ok) throw new Error('Failed to insert todo.')
  return response.json()
}

export async function updateTodo(todo: Todo): Promise<Todo> {
  const response = await fetch(`${API_URL}/${todo.id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(todo),
  })

  if (!response.ok) throw new Error('Failed to update todo.')
  return response.json()
}

export async function deleteTodo(id: number): Promise<boolean> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) throw new Error('Failed to delete todo.')
  return response.json()
}

// export async function insertMessage(data: MessageResponse): Promise<MessageResponse> {
//   const res = await fetch(`${API_BASE}/message`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(data),
//   })

//   if (!res.ok) throw new Error('Error to inser message')
//   return res.json()
// }

// const fetchTodos = async () => {
//   try {
//     setLoading(true);
//     const response = await fetch(`${API_BASE_URL}/todos`);
//     if (!response.ok) throw new Error('Failed to fetch todos');
//     const data = await response.json();
//     setTodos(data);
//     setError(null);
//   } catch (err) {
//     setError('Failed to load todos');
//     console.error('Error fetching todos:', err);
//   } finally {
//     setLoading(false);
//   }
// };
