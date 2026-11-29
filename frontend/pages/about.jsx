import "../css/style.css"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"

function About() {
  return (
    <>
      <Navbar />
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
                designed to heip Japanese learners read more,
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
        </div>
      </main>
      <Footer />
    </>
  )
}

export default About