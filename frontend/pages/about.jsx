
function About() {
  return (
    <>
      <main>
        <div className="container page-main">
          <div className="page-heading">
            <h1>About Japanese Reading Aide</h1>
            <p>
              Helping Japanese learners read with fewer
              interruptions and build vocabulary with
              confidence
            </p>
          </div>
          <div className="about-grid">
            <article className="card">
              <h2>✿ Our Mission</h2>
              <p>
                Japanese Reading Aide is a study companion
                designed to help Japanese learners read more,
                understand more, and grow their vocabulary.
                By analyzing texts and highlighting unfamiliar
                words, we make it easier to build reading
                skills and find material that matches your
                level.
              </p>
            </article>
            <article className="card">
              <h2>Key Features</h2>
              <ul>
                <li>Paste or upload Japanese text.</li>
                <li>Inspect Japanese vocabulary and English definitions.</li>
                <li>Save readings for later review.</li>
                <li>Generate flashcards to study vocabulary.</li>
                <li>Track vocabulary coverage and learning progress.</li>
              </ul>
            </article>
            <article className="card">
              <h2>Who Is This For?</h2>
              <p>
                This tool is designed for Japanese learners,
                including students in Hunter College's Japanese
                courses, self-learners, and anyone who wants
                to improve their reading skills.
              </p>
            </article>
            <article className="card">
              <h2>About This Project</h2>
              <p>
                Japanese Reading Aide is a college project created
                by Anthony Etwaru, Noah Alayon, and Salma
                Garden Mendez to make Japanese reading practice
                more accessible and effective for learners.
              </p>
            </article>
          </div>
          <section className="card dictionary-card" id="dictionary">
            <h2>Dictionary sources</h2>
            <p>English definitions and dictionary readings come from JMdict, copyright
              Electronic Dictionary Research and Development Group (EDRDG). The app
              extracts English glosses and normalizes kana from the jmdict-simplified JSON conversion.</p>
            <ul>
              <li><a href="https://www.edrdg.org/jmdict/j_jmdict.html">JMdict project documentation</a></li>
              <li><a href="https://www.edrdg.org/edrdg/licence.html">EDRDG dictionary licence (CC BY-SA 4.0)</a></li>
              <li><a href="https://github.com/scriptin/jmdict-simplified">jmdict-simplified</a></li>
            </ul>
          </section>
        </div>
      </main>
    </>
  )
}

export default About
