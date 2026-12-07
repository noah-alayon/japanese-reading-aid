import { Link } from 'react-router-dom';

export default function Footer() {
  return <footer className="site-footer">
    Japanese Reading Aide · Dictionary data from <Link to="/about#dictionary">JMdict (EDRDG)</Link>
  </footer>;
}
