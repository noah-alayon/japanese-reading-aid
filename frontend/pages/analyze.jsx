import "../css/style.css"
import "../components/Navbar"
import "../components/Footer"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"

function Analyze() {
  return (
    <>
      <Navbar />

      <main class="analyze-page">
        <div class="container">
          <section class="analyze-heading">
            <h1>Analyze a Japanese Reading</h1>
            <p>
              Upload a file or paste Japanese text
              to see your vocabulary analysis.
            </p>
          </section>

          <section class="analyze-container" aria-label="Reading analysis form">
            <form id="analyze-form">
              <div class="reading-title-field">
                <label for="title">Reading Title</label>
                <input type="text" id="title" maxlength="100" placeholder="Enter a title for your reading" />
              </div>

              <div id="upload-panel" class="input-panel">
                <div id="drop-zone" class="upload-area">
                  <div class="upload-icon" aria-hidden="true">✿</div>
                  <p class="upload-message">Drag and drop a file here</p>
                  <p class="upload-or">or</p>
                  <label for="file" class="choose-file-button">
                    Choose a File
                  </label>
                  <input type="file" id="file" accept=".txt,text/plain" class="file-input" />
                  <p id="file-name" class="file-name" aria-live="polite">
                    No file selected
                  </p>
                  <p class="file-hint">Supports UTF-8 .txt files up to 1 MB</p>
                </div>
              </div>

              <div id="paste-panel" class="input-panel" hidden>
                <label for="text" class="visually-hidden">
                  Japanese reading text
                </label>
                <textarea id="text" lang="ja" placeholder="今日は図書館で日本語の本を読みました。"></textarea>
              </div>

              <div class="analyze-submit">
                <button type="submit" id="submit" class="button primary analyze-button">
                  Analyze Reading
                </button>
              </div>
              <p id="status" class="analyze-status" role="status" aria-live="polite"></p>
            </form>
          </section>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default Analyze