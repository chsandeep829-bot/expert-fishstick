import { FormEvent, useState } from 'react';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

type ApiResult = {
  message?: string;
  error?: string;
  user?: { email?: string; displayName?: string };
  authConfig?: { apiKey: string; authDomain: string; projectId: string };
  providers?: { google?: boolean; emailPassword?: boolean; passwordRecovery?: boolean };
};

type Mode = 'signin' | 'signup' | 'forgot' | 'verify';

async function readApiResult(response: Response): Promise<ApiResult> {
  const raw = await response.text();
  try {
    return JSON.parse(raw) as ApiResult;
  } catch {
    const contentType = response.headers.get('content-type') || 'unknown content type';
    throw new Error(`Authentication API returned a non-JSON response (HTTP ${response.status}, ${contentType}). Check the Expert Fishstick Worker route and Sandeep Auth base URL.`);
  }
}

export function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [isError, setIsError] = useState(false);
  const [mode, setMode] = useState<Mode>('signin');
  const [signedIn, setSignedIn] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState('');

  function showError(error: unknown) {
    setIsError(true);
    setNotice(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    setIsError(false);
    try {
      const endpoint = mode === 'forgot'
        ? '/api/auth/password-reset'
        : mode === 'signup'
          ? '/api/auth/signup'
          : mode === 'verify'
            ? '/api/auth/verify-email'
            : '/api/auth/signin';
      const payload = mode === 'forgot'
        ? { email, continueUrl: window.location.origin + '/login' }
        : mode === 'signup'
          ? { email, password, displayName: displayName.trim() || undefined }
          : mode === 'verify'
            ? { token: verificationToken.trim() }
            : { email, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await readApiResult(response);
      if (!response.ok) {
        throw new Error(result.message || result.error || (mode === 'forgot'
          ? 'Could not request password reset.'
          : mode === 'signup' ? 'Account creation failed.' : 'Sign-in failed. Please check your details.') + ` (HTTP ${response.status})`);
      }

      if (mode === 'forgot') {
        setNotice(result.message || 'If an account exists for this email, password reset instructions have been sent.');
      } else if (mode === 'signup') {
        setMode('verify');
        setNotice(result.message || 'Account created. Check your email for the verification token, then enter it below.');
      } else if (mode === 'verify') {
        setMode('signin');
        setVerificationToken('');
        setNotice(result.message || 'Email verified. You can now sign in.');
      } else {
        setSignedInEmail(result.user?.email || email);
        setPassword('');
        setSignedIn(true);
      }
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    setBusy(true);
    setNotice('');
    setIsError(false);
    try {
      const configResponse = await fetch('/api/auth/config', { cache: 'no-store' });
      const config = await readApiResult(configResponse);
      if (!configResponse.ok || !config.authConfig) {
        throw new Error(config.message || config.error || `Could not load Google sign-in configuration (HTTP ${configResponse.status}).`);
      }
      if (config.providers?.google === false) {
        throw new Error('Google sign-in is disabled in your Sandeep Auth project settings.');
      }
      const firebaseApp = getApps().length ? getApp() : initializeApp(config.authConfig);
      const credential = await signInWithPopup(getAuth(firebaseApp), new GoogleAuthProvider());
      const idToken = await credential.user.getIdToken();
      const exchange = await fetch('/api/auth/oauth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'google', idToken }),
      });
      const result = await readApiResult(exchange);
      if (!exchange.ok) {
        throw new Error(result.message || result.error || `Google sign-in could not be completed (HTTP ${exchange.status}).`);
      }
      setSignedInEmail(result.user?.email || credential.user.email || '');
      setSignedIn(true);
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode: Mode) {
    setMode(nextMode);
    setNotice('');
    setIsError(false);
  }

  function returnToSignIn() {
    setSignedIn(false);
    setMode('signin');
    setNotice('');
    setPassword('');
    setDisplayName('');
  }

  const heading = mode === 'forgot'
    ? 'Reset your password'
    : mode === 'verify' ? 'Verify your email'
    : mode === 'signup' ? 'Create your account' : 'Sign in to your account';

  const description = mode === 'forgot'
    ? 'Enter your email and we will send password reset instructions.'
    : mode === 'verify' ? 'Enter the verification token sent to your email address.'
    : mode === 'signup' ? 'Create an account to get started with Expert Fishstick.'
    : 'Enter your email address and password to continue.';

  return (
    <main className="page-shell">
      <header className="topbar"><a className="brand" href="/" aria-label="Expert Fishstick home"><span className="brand-mark">EF</span><span>Expert Fishstick</span></a></header>
      {signedIn ? (
        <section className="success-layout" aria-live="polite"><div className="success-card">
          <div className="success-icon" aria-hidden="true">✓</div><span className="form-kicker">AUTHENTICATION SUCCESSFUL</span>
          <h1>Thank you!</h1><p>You have successfully {mode === 'signup' ? 'created your account' : 'signed in'} to Expert Fishstick.</p>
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
              <h2>{heading}</h2><p>{description}</p>
            </div>
            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === 'signup' && <><label htmlFor="displayName">Name (optional)</label><input id="displayName" type="text" autoComplete="name" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Your name" /></>}
              {mode !== 'verify' && <><label htmlFor="email">Email address</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></>}
              {mode === 'verify' && <><label htmlFor="verificationToken">Email verification token</label><input id="verificationToken" type="text" autoComplete="one-time-code" required value={verificationToken} onChange={e => setVerificationToken(e.target.value)} placeholder="Paste your verification token" /></>}
              {mode !== 'forgot' && mode !== 'verify' && <><label htmlFor="password">Password</label><input id="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={6} required value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'signup' ? 'Create a password (min. 6 characters)' : 'Enter your password'} /></>}
              <button type="submit" disabled={busy}>{busy
                ? (mode === 'forgot' ? 'Sending…' : mode === 'verify' ? 'Verifying…' : mode === 'signup' ? 'Creating account…' : 'Signing in…')
                : (mode === 'forgot' ? 'Send reset instructions' : mode === 'verify' ? 'Verify email' : mode === 'signup' ? 'Create account' : 'Sign in')}</button>
              {mode === 'signin' && <><button className="google-button" type="button" disabled={busy} onClick={handleGoogleSignIn}><span className="google-g">G</span> Continue with Google</button>
                <button className="text-button forgot-link" type="button" onClick={() => changeMode('forgot')}>Forgot password?</button>
                <p className="mode-switch">New here? <button className="text-button" type="button" onClick={() => changeMode('signup')}>Create an account</button></p>
              </>}
              {mode === 'signup' && <p className="mode-switch">Already have an account? <button className="text-button" type="button" onClick={() => changeMode('signin')}>Sign in</button></p>}
              {(mode === 'forgot' || mode === 'verify') && <button className="text-button" type="button" onClick={() => changeMode('signin')}>Back to sign in</button>}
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
