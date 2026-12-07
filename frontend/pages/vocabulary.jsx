import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Vocabulary() {
  const [cards, setCards] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api('/vocabulary', { signal: controller.signal }).then(setCards).catch((problem) => {
      if (!controller.signal.aborted) setError(problem.message);
    });
    return () => controller.abort();
  }, []);

  async function change(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      setCards(await api('/vocabulary'));
      setEditing(null);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  const search = query.trim().toLowerCase();
  const visible = (cards ?? []).filter((card) =>
    (filter === 'all' || card.known === (filter === 'known')) &&
    [card.word, card.reading, card.meaning, card.pos].some((value) => value?.toLowerCase().includes(search)));

  return <main className="container page-main stack vocabulary-page">
    <header className="page-heading page-tools-heading">
      <div><h1>My Vocabulary</h1><p>Manage your saved words.</p></div>
      {cards && <button className="button primary" type="button" disabled={busy}
        onClick={() => setEditing({})}>+ Add Card</button>}
    </header>
    {error && <p className="notice" role="alert">{error}</p>}
    {cards && <section className="card stack prototype-table library-panel">
      <div className="toolbar">
        <input type="search" aria-label="Search vocabulary" placeholder="Search vocabulary" value={query}
          onChange={(event) => setQuery(event.target.value)} />
        <select aria-label="Knowledge status" value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="all">All words</option><option value="known">Known</option><option value="unfamiliar">Unfamiliar</option>
        </select>
      </div>
      {editing && <form className="stack checklist-form" key={editing.id ?? 'new'} onSubmit={(event) => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const body = Object.fromEntries(values);
        if (editing.id) body.known = values.has('known');
        change(() => api(editing.id ? '/vocabulary/' + editing.id : '/vocabulary/manual',
          { method: editing.id ? 'PATCH' : 'POST', body }));
      }}>
        <label>Word<input required name="word" maxLength={256} defaultValue={editing.word} /></label>
        <label>Part of speech<input required name="pos" maxLength={30} defaultValue={editing.pos}
          list="word-parts" /></label>
        <datalist id="word-parts">{['名詞', '動詞', '形容詞', '副詞'].map((pos) => <option key={pos} value={pos} />)}</datalist>
        <label>Reading<input name="reading" maxLength={256} defaultValue={editing.reading} /></label>
        <label>Definition<textarea name="meaning" rows="3" maxLength={3000} defaultValue={editing.meaning} /></label>
        {editing.id && <label><input type="checkbox" name="known" defaultChecked={editing.known} /> Known</label>}
        <div className="actions">
          <button className="button primary" disabled={busy}>Save word</button>
          <button className="button secondary" type="button" disabled={busy} onClick={() => setEditing(null)}>Cancel</button>
        </div>
      </form>}
      {!visible.length && <p>{cards.length ? 'No matching words.' : 'Your vocabulary is empty.'}</p>}
      {visible.length > 0 && <div className="table-scroll"><table>
        <thead><tr>{['Word', 'Reading', 'Definition', 'Part of speech', 'Status', 'Actions'].map((label) =>
          <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{visible.map((card) => <tr key={card.id}>
          <th scope="row" lang="ja">{card.word}</th><td lang="ja">{card.reading || '—'}</td>
          <td>{card.meaning || '—'}</td><td lang="ja">{card.pos}</td><td>{card.known ? 'Known' : 'Unfamiliar'}</td>
          <td><div className="actions">
            <button className="text-action" type="button" disabled={busy}
              onClick={() => setEditing(card)}>Edit</button>
            <button className="text-action" type="button" disabled={busy} onClick={() => {
              if (window.confirm(`Remove “${card.word}”?`)) change(() => api('/vocabulary/' + card.id, { method: 'DELETE' }));
            }}>Delete</button>
          </div></td>
        </tr>)}</tbody>
      </table></div>}
    </section>}
  </main>;
}
