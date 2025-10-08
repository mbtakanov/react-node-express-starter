import { useState } from 'react'

export default function ControlledComponent() {
  const [name, setName] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert(`Submitted: ${name}`)
  }

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <label className="block mb-2">
        Name:
        <input
          type="text"
          className="border p-2 ml-2"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <button type="submit" className="bg-blue-500 text-white px-3 py-1 rounded">
        Submit
      </button>
    </form>
  )
}
