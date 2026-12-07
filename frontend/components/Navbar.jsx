import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const links = [['/', 'Home'], ['/analyze', 'Analyze'], ['/study', 'Study'], ['/readings', 'My Readings'], ['/vocabulary', 'Vocabulary'], ['/about', 'About'], ['/account', 'Account']];

export default function Navbar() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return <header className="site-header">
    <div className="container nav-bar">
      <Link className="brand" to="/">✿ Japanese Reading Aide</Link>
      <nav aria-label="Main navigation">
        {links.map(([path, label]) => <NavLink key={path} to={path} end={path === '/'}>{label}</NavLink>)}
      </nav>
      <button className="theme-toggle" type="button"
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={() => setDarkMode(!darkMode)}>{darkMode ? '☀' : <span className="moon-icon" aria-hidden="true" />}</button>
    </div>
  </header>;
}
