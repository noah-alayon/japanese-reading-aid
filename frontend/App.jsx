import { HashRouter as Router, Routes, Route } from "react-router-dom"
import Home from "./pages/home"
import About from "./pages/about"
import Analyze from "./pages/analyze"

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/analyze" element={<Analyze />} />
      </Routes>
    </Router>
  )
}

export default App