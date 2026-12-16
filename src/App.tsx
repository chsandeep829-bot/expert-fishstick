import { FormEvent, useState } from 'react';

type SignInResult = {
  message?: string;
  error?: string;
  [key: string]: unknown;
};

export function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [isError, setIsError] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    setIsError(false);
    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = (await response.json().catch(() => ({}))) as SignInResult;
      if (!response.ok) {
        throw new Error(typeof result.error === 'string' ? result.error : typeof result.message === 'string' ? result.message : 'Sign-in failed. Please check your details.');
      }
      setPassword('');
      setSignedIn(true);
    } catch (error) {
      setIsError(true);
      setNotice(error instanceof Error ? error.message : 'Unable to connect to the authentication service.');
    } finally {
      setBusy(false);
    }
  }

  function returnToSignIn() {
    setSignedIn(false);
    setNotice('');
    setPassword('');
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Expert Fishstick home">
          <span className="brand-mark">EF</span>
          <span>Expert Fishstick</span>
        </a>
      </header>
      {signedIn ? (
        <section className="success-layout" aria-live="polite">
          <div className="success-card">
            <div className="success-icon" aria-hidden="true">✓</div>
            <span className="form-kicker">SIGN-IN SUCCESSFUL</span>
            <h1>Thank you!</h1>
            <p>You have successfully signed in to Expert Fishstick.</p>
            <div className="signed-in-email">{email}</div>
            <button className="secondary-button" type="button" onClick={returnToSignIn}>Back to sign-in</button>
          </div>
        </section>
      ) : (
        <section className="login-layout">
          <div className="intro-panel">
            <div className="eyebrow"><span className="status-dot" /> YOUR WORKSPACE STARTS HERE</div>
            <h1>Welcome<br /><span>back.</span></h1>
            <p>Sign in securely to continue to your Expert Fishstick workspace.</p>
            <div className="trust-note"><span className="shield">✓</span><span>Authentication powered by Sandeep Auth</span></div>
          </div>
          <div className="form-panel">
            <div className="form-heading">
              <span className="form-kicker">ACCOUNT ACCESS</span>
              <h2>Sign in to your account</h2>
              <p>Enter your email address and password to continue.</p>
            </div>
            <form className="auth-form" onSubmit={handleSubmit}>
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
              <label htmlFor="password">Password</label>
              <input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" />
              <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
              {notice && <p className={isError ? 'auth-notice error' : 'auth-notice'} role="alert">{notice}</p>}
            </form>
            <p className="legal-note">Your API credentials are kept on the server and are never sent to the browser.</p>
          </div>
        </section>
      )}
      <footer className="footer"><span>© {new Date().getFullYear()} Expert Fishstick</span><span>Powered by Sandeep Auth</span></footer>
    </main>
  );
}
