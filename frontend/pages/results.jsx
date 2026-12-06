import "../css/style.css"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"
import WordRow from "../components/WordRow";
import { Link } from "react-router-dom"
import { useLocation } from "react-router-dom";

function Results() {
  const location = useLocation();
  const data = location.state.data;
  const text = location.state.text;

  return (
    <>
      <Navbar />
      <main>
        <div className="container page-main">
          <div className="card empty" hidden="" id="empty">
            <h1>No reading selected</h1>
            <Link to="/analyze" className="link button primary">
              Analyze a reading
            </Link>
          </div>
          <div id="content">
            <div className="page-heading">
              <h1 id="reading-title" style={{ marginTop: 24 }}>
                Analysis Result
              </h1>
              <p>
                Vocabulary coverage estimates recognition of
                analyzed vocabulary occurrences, not full
                reading comprehension.
              </p>
            </div>
            <section className="card" style={{ marginBottom: 20 }}>
              <div className="big-number" id="percent">—</div>
              <p className="stats" id="stats"></p>
              <div className="actions">
                <button className="button primary" id="save">
                  Save to My Readings
                </button>
                <button className="button secondary" id="study">
                  Study unfamiliar words →
                </button>
              </div>
              <p id="message" role="status"></p>
            </section>
            <section className="card" style={{ marginBottom: 20 }}>
              <h2>Your reading</h2>
              <p className="subtle">
                Red = Unfamiliar ·
                Hover over words to see available meanings.
              </p>
              {/* Original Text File Contents */}
              <div className="original" id="original" lang="ja">{text}</div>
            </section>
            <section className="card">
              <h2>Vocabulary</h2>
              <p className="subtle">
                Check “Known” to update coverage immediately.
                Unknown words can become flashcards.
              </p>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Word</th>
                      <th>Reading</th>
                      <th>Definition</th>
                    </tr>
                  </thead>
                  <tbody id="vocab-body">
                    {data
                      .filter((word) => word.reading)
                      .map((word, index) => (
                        <WordRow
                          key={index}
                          word={word.word}
                          reading={word?.reading}
                          meaning={word?.meaning}
                        />
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Results