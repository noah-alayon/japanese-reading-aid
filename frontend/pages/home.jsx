import { useState } from 'react';
import { Link } from 'react-router-dom';
import { samplePath, samplePreview } from '../sampleReading';

export default function Home() {
  const [showMeaning, setShowMeaning] = useState(false);

  return <main>
    <section className="home-hero container">
      <div className="home-layout">
        <div className="hero-copy">
          <h1>Read Japanese <span>with confidence.</span></h1>
          <p>Paste a Japanese passage or upload a text file to see word readings and English definitions as you read.</p>
          <div className="actions">
            <Link to="/analyze" className="button primary">Analyze a reading</Link>
            <Link to={samplePath} className="button secondary">Try a sample</Link>
          </div>
          <p className="home-account-note">You can analyze text without an account.</p>
        </div>

        <aside aria-labelledby="home-preview-title" className="card hero-preview">
          <h2 className="preview-title" id="home-preview-title">Reading preview</h2>
          <p className="sample-sentence" lang="ja">{samplePreview.before}<button
            type="button" className="reading-token token-unknown"
            aria-expanded={showMeaning} aria-controls="sample-meaning"
            onClick={() => setShowMeaning(!showMeaning)}>{samplePreview.word}</button>{samplePreview.after}</p>
          <div className="sample-word" id="sample-meaning" aria-live="polite">
            {showMeaning ? <p className="sample-gloss"><strong lang="ja">としょかん</strong> · library</p>
              : <p>Select the highlighted word to see its reading and meaning.</p>}
          </div>
        </aside>
      </div>
    </section>

    <section className="container home-features">
      <h2>How it works</h2>
      <ol className="feature-grid">
        <li className="card">
          <h3><Link to="/analyze">Analyze a passage</Link></h3>
          <p>See unfamiliar words highlighted in the original text.</p>
        </li>
        <li className="card">
          <h3><Link to="/vocabulary">Save words</Link></h3>
          <p><Link to="/account">Create an account</Link> to keep your readings, vocabulary, and study history.</p>
        </li>
        <li className="card">
          <h3><Link to="/study">Review with flashcards</Link></h3>
          <p>Practice saved words and review the ones you missed.</p>
        </li>
      </ol>
    </section>
  </main>;
}
