import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api';

export default function Study() {
  const { state, key } = useLocation();
  return <StudyDeck key={key} selectedIds={state?.ids} />;
}

function StudyDeck({ selectedIds }) {
  const [words, setWords] = useState(null);
  const [history, setHistory] = useState(null);
  const [filter, setFilter] = useState(selectedIds ? 'selected' : 'all');
  const [focus, setFocus] = useState(selectedIds);
  const [answers, setAnswers] = useState([]);
  const [sessionId, setSessionId] = useState(() => crypto.randomUUID());
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        setWords(await api('/vocabulary', { signal: controller.signal }));
        setHistory(await api('/study-sessions', { signal: controller.signal }));
      } catch (problem) {
        if (!controller.signal.aborted) setError(problem.message);
      }
    }
    load();
    return () => controller.abort();
  }, []);

  const selected = new Set(focus);
  const deck = (words ?? []).filter((word) => !focus || selected.has(word.id));
  const card = deck[answers.length];
  const missed = answers.filter((answer) => !answer.correct);
  const finished = Boolean(deck.length && !card);

  async function saveSession(responses) {
    await api('/study-sessions', { method: 'POST', body: {
      id: sessionId, answers: responses.map(({ id, correct }) => ({ id, correct })),
    } });
    setSaved(true);
    setHistory(await api('/study-sessions'));
  }

  async function respond(correct) {
    setBusy(true);
    setError('');
    try {
      await api('/vocabulary/' + card.id, { method: 'PATCH', body: { known: correct } });
      const responses = [...answers, { id: card.id, word: card.word, correct }];
      setAnswers(responses);
      setWords((current) => current.map((word) => word.id === card.id ? { ...word, known: correct } : word));
      setRevealed(false);
      if (responses.length === deck.length) await saveSession(responses);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  async function retry() {
    setBusy(true);
    setError('');
    try {
      await saveSession(answers);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  function start(ids, nextFilter = 'all') {
    setFilter(nextFilter);
    setFocus(ids);
    setAnswers([]);
    setSessionId(crypto.randomUUID());
    setRevealed(false);
    setSaved(false);
    setError('');
  }

  return <main className="container page-main stack study-page">
    <header className="page-heading"><h1>Study Flashcards</h1><p>Review saved vocabulary at your own pace.</p></header>
    {error && <p className="notice" role="alert">{error}</p>}
    {!words && !error && <p role="status">Loading flashcards…</p>}
    {words && !answers.length && <div className="toolbar study-filters" aria-label="Study deck">
      {[['all', 'All Cards'], ['learning', 'Learning'], ['known', 'Known']].map(([value, label]) =>
        <button type="button" key={value} className="button secondary" aria-pressed={filter === value}
          disabled={busy} onClick={() => start(value === 'all' ? undefined
            : words.filter((word) => word.known === (value === 'known')).map((word) => word.id), value)}>
          {label}
        </button>)}
    </div>}
    {words && !deck.length && <section className="card empty"><h2>No flashcards in this deck</h2>
      {focus && <button className="button secondary" type="button" onClick={() => start()}>Show all cards</button>}
      <Link to="/vocabulary" className="button primary">My Vocabulary</Link></section>}
    {card && <section className="study-active" aria-label="Current flashcard">
      <p className="study-position" aria-label={`Card ${answers.length + 1} of ${deck.length}`}>
        {answers.length + 1}/{deck.length}
      </p>
      <progress className="visually-hidden" aria-label="Session progress" value={answers.length} max={deck.length} />
      <div className="card flashcard" aria-live="polite">
        <p className="jp" lang="ja">{card.word}</p>
        <p className="card-reading" lang="ja">{card.reading || '—'}</p>
        {revealed ? <div className="answer"><p>{card.meaning || 'Definition unavailable'}</p></div>
          : <button type="button" className="text-action reveal-action"
            onClick={() => setRevealed(true)}>Reveal answer</button>}
      </div>
      <div className="actions study-responses">
        <button type="button" className="button secondary" disabled={busy || !revealed}
          onClick={() => respond(false)}>✕ Did Not Know</button>
        <button type="button" className="button primary" disabled={busy || !revealed}
          onClick={() => respond(true)}>✓ Knew It</button>
      </div>
    </section>}
    {finished && <section className="card stack">
      <h2>Session summary</h2>
      <p>{answers.length - missed.length} of {answers.length} recalled</p>
      {missed.length > 0 && <><h3>Missed vocabulary</h3><ul>
        {missed.map((answer) => <li lang="ja" key={answer.id}>{answer.word}</li>)}
      </ul></>}
      <div className="actions">
        {!saved && <button type="button" className="button primary" disabled={busy} onClick={retry}>Save session</button>}
        {saved && missed.length > 0 && <button type="button" className="button primary"
          onClick={() => start(missed.map((answer) => answer.id), 'selected')}>Review missed words</button>}
        {saved && <button type="button" className="button secondary" onClick={() => start()}>Start a new session</button>}
      </div>
    </section>}
    {history && <section className="card stack">
      <h2>Overall study progress</h2>
      <p>{history.progress
        ? `${history.progress.sessions} ${history.progress.sessions === 1 ? 'session' : 'sessions'} · ${history.progress.correct} of ${history.progress.reviewed} responses recalled`
        : 'Complete a session to track your progress.'}</p>
      {history.recent.length > 0 && <><h3>Recent sessions</h3><ul>
        {history.recent.map((session) => <li key={session._id}>
          <time dateTime={session.completedAt}>{new Date(session.completedAt).toLocaleString()}</time>
          {' · '}{session.correct} of {session.reviewed} recalled
        </li>)}
      </ul></>}
    </section>}
  </main>;
}
