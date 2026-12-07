import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/home';
import About from './pages/about';
import Analyze from './pages/analyze';
import Results from './pages/results';
import Readings from './pages/readings';
import Account from './pages/account';
import Vocabulary from './pages/vocabulary';
import Study from './pages/study';

export default function App() {
  return <>
    <Navbar />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/analyze" element={<Analyze />} />
      <Route path="/results" element={<Results />} />
      <Route path="/readings/:id" element={<Results />} />
      <Route path="/readings" element={<Readings />} />
      <Route path="/account" element={<Account />} />
      <Route path="/vocabulary" element={<Vocabulary />} />
      <Route path="/study" element={<Study />} />
      <Route path="*" element={<main className="container page-main">
        <h1>Page not found</h1><Link to="/">Return home</Link>
      </main>} />
    </Routes>
    <Footer />
  </>;
}
