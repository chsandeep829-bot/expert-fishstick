import { FormEvent, useState } from 'react';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

type ApiResult = { message?: string; error?: string; user?: { email?: string }; authConfig?: { apiKey: string; authDomain: string; projectId: string }; providers?: { google?: boolean; passwordRecovery?: boolean } };

export function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [isError, setIsError] = useState(false);
  const [mode, setMode] = useState<'signin' | 'forgot'>('signin');
  const [signedIn, setSignedIn] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState('');

  function showError(error: unknown) {
    setIsError(true);
    setNotice(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setNotice(''); setIsError(false);
    try {
      const response = await fetch(mode === 'forgot' ? '/api/auth/password-reset' : '/api/auth/signin', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'forgot' ? { email, continueUrl: window.location.origin + '/login' } : { email, password }),
      });
      const result = (await response.json().catch(() => ({}))) as ApiResult;
      if (!response.ok) throw new Error(result.message || result.error || (mode === 'forgot' ? 'Could not request password reset.' : 'Sign-in failed. Please check your details.'));
      if (mode === 'forgot') {
        setNotice(result.message || 'If an account exists for this email, password reset instructions have been sent.');
      } else {
        setSignedInEmail(result.user?.email || email);
        setPassword('');
        setSignedIn(true);
      }
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  }

  async function handleGoogleSignIn() {
    setBusy(true); setNotice(''); setIsError(false);
    try {
      const configResponse = await fetch('/api/auth/config', { cache: 'no-store' });
      const config = (await configResponse.json()) as ApiResult;
      if (!configResponse.ok || !config.authConfig) throw new Error(config.message || config.error || 'Could not load Google sign-in configuration.');
      if (config.providers?.google === false) throw new Error('Google sign-in is disabled in your Sandeep Auth project settings.');
      const firebaseApp = getApps().length ? getApp() : initializeApp(config.authConfig);
      const credential = await signInWithPopup(getAuth(firebaseApp), new GoogleAuthProvider());
      const idToken = await credential.user.getIdToken();
      const exchange = await fetch('/api/auth/oauth', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'google', idToken }),
      });
      const result = (await exchange.json().catch(() => ({}))) as ApiResult;
      if (!exchange.ok) throw new Error(result.message || result.error || 'Google sign-in could not be completed.');
      setSignedInEmail(result.user?.email || credential.user.email || '');
      setSignedIn(true);
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  }

  function returnToSignIn() {
    setSignedIn(false); setMode('signin'); setNotice(''); setPassword('');
  }

  return (
    <main className="page-shell">
      <header className="topbar"><a className="brand" href="/" aria-label="Expert Fishstick home"><span className="brand-mark">EF</span><span>Expert Fishstick</span></a></header>
      {signedIn ? (
        <section className="success-layout" aria-live="polite"><div className="success-card">
          <div className="success-icon" aria-hidden="true">✓</div><span className="form-kicker">SIGN-IN SUCCESSFUL</span>
          <h1>Thank you!</h1><p>You have successfully signed in to Expert Fishstick.</p>
          {signedInEmail && <div className="signed-in-email">{signedInEmail}</div>}
          <button className="secondary-button" type="button" onClick={returnToSignIn}>Back to sign-in</button>
        </div></section>
      ) : (
        <section className="login-layout">
          <div className="intro-panel"><div className="eyebrow"><span className="status-dot" /> YOUR WORKSPACE STARTS HERE</div>
            <h1>Welcome<br /><span>back.</span></h1><p>Sign in securely to continue to your Expert Fishstick workspace.</p>
            <div className="trust-note"><span className="shield">✓</span><span>Authentication powered by Sandeep Auth</span></div>
          </div>
          <div className="form-panel">
            <div className="form-heading"><span className="form-kicker">ACCOUNT ACCESS</span>
              <h2>{mode === 'forgot' ? 'Reset your password' : 'Sign in to your account'}</h2>
              <p>{mode === 'forgot' ? 'Enter your email and we will send password reset instructions.' : 'Enter your email address and password to continue.'}</p>
            </div>
            <form className="auth-form" onSubmit={handleSubmit}>
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
              {mode === 'signin' && <><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" />
                <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
                <button className="google-button" type="button" disabled={busy} onClick={handleGoogleSignIn}><span className="google-g">G</span> Continue with Google</button>
                <button className="text-button forgot-link" type="button" onClick={() => { setMode('forgot'); setNotice(''); setIsError(false); }}>Forgot password?</button>
              </>}
              {mode === 'forgot' && <><button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset instructions'}</button><button className="text-button" type="button" onClick={() => { setMode('signin'); setNotice(''); setIsError(false); }}>Back to sign in</button></>}
              {notice && <p className={isError ? 'auth-notice error' : 'auth-notice'} role="status">{notice}</p>}
            </form>
            <p className="legal-note">Your API secret stays on the server and is never sent to the browser.</p>
          </div>
        </section>
      )}
      <footer className="footer"><span>© {new Date().getFullYear()} Expert Fishstick</span><span>Powered by Sandeep Auth</span></footer>
    </main>
  );
}
