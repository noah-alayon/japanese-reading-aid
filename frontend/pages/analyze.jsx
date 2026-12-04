import "../css/style.css"
import "../components/Navbar"
import "../components/Footer"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"
import { useState } from "react"
import { useNavigate } from "react-router-dom";

function Analyze() {
  const [fileName, setFileName] = useState("");
  const navigate = useNavigate();

  // Handle form submit event (when you click analyze)
  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const file = formData.get("file");
    if (!file) return;

    const text = await file.text();
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text })
    });

    const data = await response.json();
    console.log(data);
    navigate("/results", { state: { data, text } });
  }

  // Handle file upload event (when you choose a file)
  function handleChange(event) {
    const file = event.target.files[0];
    if (file) {
      setFileName(file.name);
    }
    else {
      setFileName("");
    }
  }

  // Conditionally render nothing or the fileName
  function uploadFileText() {
    if (fileName) {
      return (
        <>
          <div className="file-name">{fileName}</div>
        </>
      )
    }

    return (
      <>
        <p id="file-name" className="file-name" aria-live="polite">
          No file selected
        </p>
        <p className="file-hint">
          Supports UTF-8 .txt files up to 1 MB
        </p>
      </>
    )
  }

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
            {/* Submit the form to send a POST to Express */}
            <form id="analyze-form" method="POST" onSubmit={handleSubmit}>
              <div className="reading-title-field">
                <label htmlFor="title">Reading Title</label>
                <input type="text" id="title" maxLength="100" placeholder="Enter a title for your reading" />
              </div>

              <div id="upload-panel" className="input-panel">
                <div id="drop-zone" className="upload-area">
                  <div className="upload-icon" aria-hidden="true">✿</div>
                  <p className="upload-message">Upload file here</p>
                  <label htmlFor="file" className="choose-file-button">
                    Choose a File
                  </label>
                  {/* Upload file button */}
                  <input 
                    type="file" 
                    id="file" 
                    name="file" 
                    accept=".txt,text/plain" 
                    className="file-input" 
                    onChange={handleChange}
                  />
                  {uploadFileText()}
                </div>
              </div>

              <div className="analyze-submit">
                <button type="submit" id="submit" className="button primary analyze-button">
                  Analyze Reading
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default Analyze