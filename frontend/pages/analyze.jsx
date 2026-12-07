import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MAX_BYTES, MAX_TITLE, validateReading } from '../../shared/reading';
import { api } from '../api';
import { rememberReading } from '../currentReading';
import { sampleText, sampleTitle } from '../sampleReading';

export default function Analyze() {
  const [params] = useSearchParams();
  const sample = params.get('sample') === 'library';
  return <ReadingForm key={sample ? 'sample' : 'blank'} sample={sample} />;
}

function ReadingForm({ sample }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('paste');
  const [title, setTitle] = useState(sample ? sampleTitle : '');
  const [text, setText] = useState(sample ? sampleText : '');
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');


  function chooseFile(next) {
    if (busy || !next) return;
    setFile(null);
    if (!/\.txt$/i.test(next.name)) return setError('Choose a .txt file.');
    if (next.size > MAX_BYTES) return setError('The file must be 1 MB or smaller.');
    setFile(next);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      let content = text;
      if (mode === 'file') {
        if (!file) throw new Error('Choose a .txt file.');
        try {
          content = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
        } catch {
          throw new Error('Save the file as UTF-8 plain text and try again.');
        }
      }
      const input = validateReading({ text: content, title });
      const analysis = await api('/analyze', { method: 'POST', body: input });
      rememberReading(analysis);
      navigate('/results');
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="analyze-page">
    <div className="container">
      <section className="analyze-heading">
        <h1>Analyze a Japanese Reading</h1>
        <p>{sample ? 'The sample is filled in. Edit it or select Analyze Reading to see the results.'
          : 'Upload a file or paste Japanese text to see your vocabulary analysis.'}</p>
      </section>
      <section className="analyze-container" aria-label="Reading analysis form">
        <form onSubmit={submit} aria-busy={busy}>
          <div className="analyze-tabs" role="group" aria-label="Input method">
            {[['file', 'Upload File'], ['paste', 'Paste Text']].map(([value, label]) =>
              <button type="button" key={value} disabled={busy} aria-pressed={mode === value}
                className={mode === value ? 'analyze-tab selected' : 'analyze-tab'}
                onClick={() => { setMode(value); setError(''); }}>{label}</button>)}
          </div>
          <div className="reading-title-field">
            <label htmlFor="title">Reading title</label>
            <input id="title" maxLength={MAX_TITLE} value={title} disabled={busy}
              placeholder="Untitled Reading" onChange={(event) => setTitle(event.target.value)} />
          </div>
          {mode === 'paste' ? <div className="field">
            <label className="visually-hidden" htmlFor="reading-text">Japanese text</label>
            <textarea id="reading-text" placeholder="Paste Japanese text here" lang="ja" rows="8" value={text} disabled={busy}
              onChange={(event) => setText(event.target.value)} />
          </div> : <div className={dragging ? 'upload-area drag-over' : 'upload-area'}
            onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              if (event.dataTransfer.files.length !== 1) {
                setFile(null);
                setError('Upload one .txt file at a time.');
                return;
              }
              chooseFile(event.dataTransfer.files[0]);
            }}>
            <p className="upload-message">Drag and drop a file here</p>
            <p className="file-hint upload-or">or</p>
            <label className="choose-file-button" htmlFor="file">Choose a File</label>
            <input type="file" id="file" className="file-input" accept=".txt,text/plain" disabled={busy}
              onChange={(event) => { chooseFile(event.target.files[0]); event.target.value = ''; }} />
            <p className="file-name" aria-live="polite">{file?.name}</p>
            <p className="file-hint">Drop a UTF-8 .txt file up to 1 MB</p>
          </div>}
          <div className="analyze-submit">
            <button className="button primary analyze-button" disabled={busy}>
              {busy ? 'Analyzing…' : 'Analyze Reading'}
            </button>
          </div>
          {error && <p className="notice" role="alert">{error}</p>}
        </form>
      </section>
    </div>
  </main>;
}
