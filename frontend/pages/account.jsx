import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Account() {
  const [account, setAccount] = useState(null);
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api('/account', { signal: controller.signal }).then(setAccount).catch((problem) => {
      if (!controller.signal.aborted) setError(problem.message);
    });
    return () => controller.abort();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget));
      await api('/account/' + (account.username ? 'logout' : register ? 'register' : 'login'), {
        method: 'POST', body,
      });
      setAccount(await api('/account'));
      setRegister(false);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="container page-main account-page">
    {error && <p className="notice" role="alert">{error}</p>}
    {!account && !error && <p role="status">Loading account…</p>}
    {account && <section className="card account-card">
      <div className="account-flower" aria-hidden="true">✿</div>
      <header>
        <h1>{account.username ? 'Your Account' : register ? 'Create an Account' : 'Welcome Back!'}</h1>
        {account.username && <p>Signed in as <strong>{account.username}</strong>.</p>}
      </header>
      {!account.available ? <p>Accounts require a MongoDB connection.</p> : account.username ?
        <>
          <p className="account-benefits">Your saved readings, vocabulary, and study history will be here when you sign in again.</p>
          <Link className="button primary account-study" to="/study">Continue studying</Link>
          <p className="account-study-note">Practice flashcards and see your past sessions.</p>
          <ul className="account-shortcuts">
            <li><Link to="/readings">My Readings</Link><p>Reopen a saved text and see how many words you know.</p></li>
            <li><Link to="/vocabulary">My Vocabulary</Link><p>Review the words you’ve saved and marked as known.</p></li>
          </ul>
          <form className="account-logout" onSubmit={submit}>
            <button className="button secondary" disabled={busy}>Log out</button>
          </form>
        </> :
        <>
          <section className="account-benefits">
            {register && <h2>Save your reading progress</h2>}
            <p>{register
              ? 'Create an account to save readings, build a vocabulary list, and keep your study history. You can analyze Japanese text without an account.'
              : 'Log in to pick up where you left off with your saved readings, vocabulary, and study history.'}</p>
          </section>
          <form className="stack checklist-form" onSubmit={submit}>
            <label>Username<input required name="username" autoComplete="username"
              pattern="[A-Za-z0-9_]{3,32}" placeholder="Enter your username" /></label>
            <label>Password<input required name="password" type="password"
              autoComplete={register ? 'new-password' : 'current-password'} minLength={12} maxLength={128} placeholder="Enter your password" /></label>
            <div className="actions">
              <button className="button primary" disabled={busy}>{register ? 'Register' : 'Log in'}</button>
              <button className="account-switch" type="button" disabled={busy}
                onClick={() => { setRegister(!register); setError(''); }}>
                {register ? 'Already have an account? Log in' : 'New to Japanese Reading Aide? Create an account'}
              </button>
            </div>
          </form>
        </>}
      {account.available && account.localProfiles && <p className="subtle">
        Readings and words you saved as a guest stay in this browser. They don’t move into your account.
      </p>}
    </section>}
  </main>;
}
