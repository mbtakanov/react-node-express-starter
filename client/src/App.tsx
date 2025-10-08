import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Todos from './features/todo/Todos'
import ControlledComponent from './features/test/ControlledComponent'
import UncontrolledComponent from './features/test/UncontrolledComponent'
import Navbar from './features/navbar/Navbar'
import Wordle from './features/wordle/Wordle'

function Home() {
  return <h1 className="text-center mt-20 text-3xl">Welcome Home</h1>
}

function About() {
  return <h1 className="text-center mt-20 text-3xl">About Page</h1>
}

function App() {
  // const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
      <Navbar />
      <div className="pt-16">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/wordle" element={<Wordle />} />
          <Route path="/about" element={<About />} />
          <Route path="/todos" element={<Todos />}></Route>
          <Route path="/cc" element={<ControlledComponent />}></Route>
          <Route path="/uc" element={<UncontrolledComponent />}></Route>
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
