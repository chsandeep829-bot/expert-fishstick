import { SandeepAuthProvider, SignIn, UserButton } from '@sandeep-auth/react';

const PROJECT_ID = 'proj_596595476f94044ec67ac1f5';

export function App() {
  return (
    <SandeepAuthProvider projectId={PROJECT_ID}>
      <main className="page-shell">
        <header className="topbar">
          <a className="brand" href="/" aria-label="Expert Fishstick home">
            <span className="brand-mark">EF</span>
            <span>Expert Fishstick</span>
          </a>
          <div className="account-area"><UserButton /></div>
        </header>

        <section className="login-layout">
          <div className="intro-panel">
            <div className="eyebrow"><span className="status-dot" /> YOUR WORKSPACE STARTS HERE</div>
            <h1>Welcome<br /><span>back.</span></h1>
            <p>Sign in securely to continue to your Expert Fishstick workspace.</p>
            <div className="trust-note"><span className="shield">✓</span><span>Secure authentication powered by Sandeep Auth</span></div>
          </div>

          <div className="form-panel">
            <div className="form-heading">
              <span className="form-kicker">ACCOUNT ACCESS</span>
              <h2>Sign in to your account</h2>
              <p>Use your connected sign-in method to continue.</p>
            </div>
            <div className="auth-widget"><SignIn /></div>
            <p className="legal-note">By continuing, you agree to use this service responsibly.</p>
          </div>
        </section>
        <footer className="footer"><span>© {new Date().getFullYear()} Expert Fishstick</span><span>Powered by Sandeep Auth</span></footer>
      </main>
    </SandeepAuthProvider>
  );
}
