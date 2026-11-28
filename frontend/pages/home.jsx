import "../css/style.css"
import { Link } from "react-router-dom"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"

function Home() {
  return (
    <>
      <Navbar/>
      <main>
        <section className="home-hero container">
          <div className="home-layout">
            <div className="hero-copy">
              <span className="pill">
                Your Japanese reading companion
              </span>
              <h1>
                Read Japanese
                <br />
                <span> with confidence. </span>
              </h1>
              <p>
                Analyze Japanese texts, discover unfamiliar words, 
                and improve your reading skills one word
                at a time.
              </p>
              <div className="actions">
                <Link to="/analyze" className="button primary link">
                  Get Started →
                </Link>
                <Link to="/about" className="button secondary link">
                  Learn More
                </Link>
              </div>
            </div>
            <aside aria-label="Reading preview" className="card hero-preview">
              <p className="preview-title">📖 Reading Preview</p>
              <p className="sample-sentence" lang="ja">
                今日は図書館で日本語の本を読みました。
              </p>
              <div className="sample-word">
                <strong lang="ja"> 図書館 </strong>
                <p>としょかん · Library</p>
              </div>
            </aside>
          </div>
        </section>
        <section className="container feature-grid">
          <article className="card">
            <h3>✎ Analyze</h3>
            <p>
              Paste Japanese text or upload a UTF-8 .txt file.
            </p>
          </article>
          <article className="card">
            <h3>✿ Study</h3>
            <p>
              Review unfamiliar vocabulary with simple 
              spaced-repetition flashcards.
            </p>
          </article>
          <article className="card">
            <h3>↗ Track progress</h3>
            <p>
              See your vocabulary coverage update as you
              learn words.
            </p>
          </article>
        </section>
      </main>
      <Footer/>
    </>
  )
}

export default Home