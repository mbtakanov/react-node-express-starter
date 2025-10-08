import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav className="bg-white shadow-md fixed w-full top-0 left-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="text-2xl font-bold text-blue-600">
            MyApp
          </Link>

          {/* Desktop menu */}
          <div className="hidden md:flex space-x-6">
            <Link to="/" className="hover:text-blue-600 transition">
              Home
            </Link>
            <Link to="/wordle" className="hover:text-blue-600 transition">
              Wordle
            </Link>
            <Link to="/todos" className="hover:text-blue-600 transition">
              Todos
            </Link>
            <Link to="/cc" className="hover:text-blue-600 transition">
              ControlledComponent
            </Link>
            <Link to="/uc" className="hover:text-blue-600 transition">
              UncontrolledComponent
            </Link>
            <Link to="/about" className="hover:text-blue-600 transition">
              About
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-gray-700 focus:outline-none"
          >
            {isOpen ? '✖' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white shadow-md">
          <div className="px-4 pt-2 pb-3 space-y-2">
            <Link to="/" className="block hover:text-blue-600" onClick={() => setIsOpen(false)}>
              Home
            </Link>
            <Link
              to="/todos"
              className="block hover:text-blue-600"
              onClick={() => setIsOpen(false)}
            >
              Todos
            </Link>
            <Link
              to="/about"
              className="block hover:text-blue-600"
              onClick={() => setIsOpen(false)}
            >
              About
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
