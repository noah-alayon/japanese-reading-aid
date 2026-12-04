import { HashRouter as Router, Routes, Route } from "react-router-dom"
import Home from "./pages/home"
import About from "./pages/about"
import Analyze from "./pages/analyze"
import Results from "./pages/results"
import Study from "./pages/study"

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/analyze" element={<Analyze />} />
        <Route path="/results" element={<Results/>} />
        <Route path="/study" element={<Study/>} />
      </Routes>
    </Router>
  )
}

export default App