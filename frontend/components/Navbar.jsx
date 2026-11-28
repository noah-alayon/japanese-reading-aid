import "../css/style.css"
import { Link } from 'react-router-dom'

function Navbar() {
    return (
        <>
            <div className="site-header">
                <div className="container nav-bar">
                    <a className="brand" href="index.html">
                        ✿ Japanese Reading Aide
                    </a>
                    <nav aria-label="Main navigation">
                        <Link to="/" className="link">Home</Link>
                        <Link to="/analyze" className="link">Analyze</Link>
                        <Link to="/study" className="link">Study</Link>
                        <Link to="/readings" className="link">Readings</Link>
                        <Link to="/about" className="link">About</Link>
                    </nav>
                    <button aria-label="Switch to dark mode" className="theme-toggle" id="theme-toggle" type="button">☾</button>
                </div>
            </div>
        </>
    )
}

export default Navbar