import { useRef } from 'react'

export default function UncontrolledComponent() {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (inputRef.current) {
      alert(`Submitted: ${inputRef.current.value}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <label className="block mb-2">
        Name:
        <input type="text" className="border p-2 ml-2" ref={inputRef} />
      </label>
      <button type="submit" className="bg-blue-500 text-white px-3 py-1 rounded">
        Submit
      </button>
    </form>
  )
}
