import "../css/style.css"
import "../components/Navbar"
import "../components/Footer"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"

function Analyze() {
  return (
    <>
      <Navbar />

      <main className="analyze-page">
        <div className="container">
          <section className="analyze-heading">
            <h1>Analyze a Japanese Reading</h1>
            <p>
              Upload a file or paste Japanese text
              to see your vocabulary analysis.
            </p>
          </section>

          <section className="analyze-container" aria-label="Reading analysis form">
            <form id="analyze-form">
              <div className="reading-title-field">
                <label for="title">Reading Title</label>
                <input type="text" id="title" maxlength="100" placeholder="Enter a title for your reading" />
              </div>

              <div id="upload-panel" className="input-panel">
                <div id="drop-zone" className="upload-area">
                  <div className="upload-icon" aria-hidden="true">✿</div>
                  <p className="upload-message">Upload file here</p>
                  <label for="file" className="choose-file-button">
                    Choose a File
                  </label>
                  <input type="file" id="file" accept=".txt,text/plain" className="file-input" />
                  <p id="file-name" className="file-name" aria-live="polite">
                    No file selected
                  </p>
                  <p className="file-hint">
                    Supports UTF-8 .txt files up to 1 MB</p>
                </div>
              </div>

              <div id="paste-panel" className="input-panel" hidden>
                <label for="text" className="visually-hidden">
                  Japanese reading text
                </label>
                <textarea id="text" lang="ja" placeholder="今日は図書館で日本語の本を読みました。"></textarea>
              </div>

              <div className="analyze-submit">
                <button type="submit" id="submit" className="button primary analyze-button">
                  Analyze Reading
                </button>
              </div>
              <p id="status" className="analyze-status" role="status" aria-live="polite"></p>
            </form>
          </section>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default Analyze