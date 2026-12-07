import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { coverage } from '../../shared/reading';
import { api } from '../api';
import { currentAnalysis, recoverReading } from '../currentReading';

export default function Results() {
  const { id } = useParams();
  const { key } = useLocation();
  return <ReadingResult key={key} id={id} initial={id ? null : currentAnalysis()} />;
}

function ReadingResult({ id, initial }) {
  const navigate = useNavigate();
  const [reading, setReading] = useState(initial);
  const [draft] = useState(() => id || initial ? null : recoverReading());
  const [loading, setLoading] = useState(Boolean(id || draft));
  const [known, setKnown] = useState(new Set());
  const [storageReady, setStorageReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [storageError, setStorageError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      // Establish the browser profile before the next request.
      if (id || draft) {
        try {
          setReading(id ? await api('/readings/' + id, { signal })
            : await api('/analyze', { method: 'POST', body: draft, signal }));
        } catch (problem) {
          if (!signal.aborted) setError(problem.message);
        } finally {
          if (!signal.aborted) setLoading(false);
        }
      }
      try {
        const words = await api('/vocabulary', { signal });
        setKnown(new Set(words.filter((word) => word.known).map((word) => word.id)));
        setStorageReady(true);
      } catch (problem) {
        if (!signal.aborted) setStorageError(problem.message);
      }
    }
    if (id || initial || draft) load();
    return () => controller.abort();
  }, [id, initial, draft]);

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  if (!reading) return <main className="container page-main">
    <section className="card empty">
      <h1>{loading ? 'Loading reading…' : error || 'No reading selected'}</h1>
      {!loading && <Link to="/analyze" className="button primary">Analyze a reading</Link>}
    </section>
  </main>;

  const { title, text, tokens, vocabulary, dictionaryAvailable } = reading;
  const { total, recognized, percent } = coverage(vocabulary, known);
  const byId = new Map(vocabulary.map((word) => [word.id, word]));
  const unfamiliar = vocabulary.filter((word) => !known.has(word.id));
  const inspected = byId.get(selected);

  async function saveWords(words) {
    for (let offset = 0; offset < words.length; offset += 250) {
      await api('/vocabulary', { method: 'POST', body: { words: words.slice(offset, offset + 250) } });
    }
  }

  function toggleWord(word, checked) {
    const previous = known;
    const updated = new Set(previous);
    if (checked) updated.add(word.id);
    else updated.delete(word.id);
    setKnown(updated);
    run(async () => {
      try {
        await api('/vocabulary', { method: 'POST', body: { words: [word], known: checked } });
      } catch (problem) {
        setKnown(previous);
        throw problem;
      }
    });
  }

  return <main className="container page-main stack results-page">
    <header className="page-heading results-heading">
      <div>
        <h1>Analysis Result</h1>
        <p>{title}{reading.createdAt && ` · ${new Date(reading.createdAt).toLocaleDateString()}`}</p>
      </div>
      <div className="actions">
        <button className="button primary" disabled={busy || !storageReady || Boolean(id)}
          onClick={() => run(async () => {
            const saved = await api('/readings', { method: 'POST', body: { title, text } });
            navigate('/readings/' + saved._id, { replace: true });
          })}>{id ? 'Reading saved' : 'Save this Reading'}</button>
        <button className="button secondary" disabled={busy || !storageReady || !unfamiliar.length}
          onClick={() => run(async () => {
            await saveWords(unfamiliar);
            navigate('/study', { state: { ids: unfamiliar.map((word) => word.id) } });
          })}>Study unfamiliar words →</button>
        <button className="button secondary" disabled={busy || !storageReady || !vocabulary.length}
          onClick={() => run(async () => { await saveWords(vocabulary); setNotice('Words added to My Vocabulary.'); })}>
          Add to Vocabulary
        </button>
        {id && <button className="button secondary" type="button" disabled={busy}
          onClick={() => setEditing(!editing)}>{editing ? 'Cancel editing' : 'Edit reading'}</button>}
      </div>
    </header>
    <div className="result-metrics">
      <section className="card">
        <h2>Vocabulary Coverage</h2>
        <div className="coverage-meter">
          <span className="big-number">{total ? percent + '%' : '—'}</span>
          {total > 0 && <progress aria-label="Vocabulary coverage" value={recognized} max={total} />}
        </div>
      </section>
      <section className="card">
        <h2>Word Statistics</h2>
        <dl className="word-statistics">
          <div><dt>Total word occurrences</dt><dd>{total}</dd></div>
          <div><dt>Known occurrences</dt><dd>{recognized}</dd></div>
          <div><dt>Unfamiliar occurrences</dt><dd>{total - recognized}</dd></div>
          <div><dt>Distinct words</dt><dd>{vocabulary.length}</dd></div>
        </dl>
      </section>
    </div>
    {(notice || editing || storageError || error) && <section className="card results-feedback">
      {notice && <p role="status">{notice}</p>}
      {editing && <form className="stack checklist-form" onSubmit={(event) => {
        event.preventDefault();
        const body = Object.fromEntries(new FormData(event.currentTarget));
        run(async () => {
          await api('/readings/' + id, { method: 'PATCH', body });
          setReading(await api('/readings/' + id));
          setEditing(false);
        });
      }}>
        <label>Reading title<input name="title" defaultValue={title} maxLength={100} /></label>
        <label>Japanese text<textarea name="text" lang="ja" defaultValue={text} rows="8" required /></label>
        <button className="button primary" disabled={busy}>Save changes</button>
      </form>}
      {storageError && <p className="notice" role="status">{storageError}</p>}
      {error && <p className="notice" role="alert">{error}</p>}
    </section>}
    <section className="card prototype-table results-words">
      <h2>Most Important Words to Learn</h2>
      {!dictionaryAvailable && <p className="notice">Import JMdict to display English definitions.</p>}
      {dictionaryAvailable && <p className="subtle">Definitions from <Link to="/about#dictionary">JMdict</Link>.</p>}
      {!vocabulary.length ? <p>No target vocabulary found in this reading.</p> :
        <div className="table-scroll"><table>
          <thead><tr>{['Word', 'Reading', 'Definition', 'Part of speech', 'Frequency', 'Known', 'Actions'].map((heading) =>
            <th key={heading} scope="col">{heading}</th>)}</tr></thead>
          <tbody>{vocabulary.map((word) => <tr key={word.id}>
            <th scope="row" lang="ja">{word.word}{word.surface !== word.word && <small> ({word.surface})</small>}</th>
            <td lang="ja">{word.reading || '—'}</td>
            <td>{word.meaning || '—'}</td><td lang="ja">{word.pos}</td><td>{word.frequency}</td>
            <td><input type="checkbox" aria-label={`Known: ${word.word} (${word.pos})`}
              disabled={busy || !storageReady} checked={known.has(word.id)}
              onChange={(event) => toggleWord(word, event.target.checked)} /></td>
            <td><button type="button" className="text-action" disabled={busy || !storageReady}
              aria-label={`Add ${word.word} to vocabulary`}
              onClick={() => run(async () => { await saveWords([word]); setNotice(`${word.word} added to My Vocabulary.`); })}>
              + Add
            </button></td>
          </tr>)}</tbody>
        </table></div>}
    </section>
    <section className="card results-text">
      <h2>Your reading</h2>
      <p className="subtle">Pink marks unfamiliar words. Select a highlighted word for details.</p>
      <div className="original" lang="ja">{tokens.map((token) => {
        const entry = byId.get(token.vocabularyId);
        if (!entry) return <span key={token.start}>{token.surface}</span>;
        return <button type="button" key={token.start}
          className={known.has(entry.id) ? 'reading-token token-known' : 'reading-token token-unknown'}
          title={[entry.reading, entry.meaning].filter(Boolean).join(' · ') || entry.word}
          onClick={() => setSelected(entry.id)}>{token.surface}</button>;
      })}</div>
      {inspected && <p aria-live="polite"><strong lang="ja">{inspected.word} {inspected.reading}</strong>
        {' · '}{inspected.meaning || 'Definition unavailable'}</p>}
    </section>
  </main>;
}
