import { useState } from "react";
import { Link } from "react-router-dom";

const Login = () => {
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="auth-page">
      <header className="auth-header">
        <Link className="auth-brand" to="/" aria-label="Bloody Buddy home">
          <img src="/logo.svg" alt="Bloody Buddy" />
        </Link>
        <Link className="auth-home" to="/">← Back to home</Link>
      </header>

      <div className="auth-content">
        <section className="auth-intro" aria-labelledby="auth-title">
          <span className="eyebrow"><span aria-hidden="true">✦</span> THE LOCAL BLOOD DONOR NETWORK</span>
          <h1 id="auth-title">Good to have<br /><em>you back.</em></h1>
          <p>Login to stay connected with your donor community and be there when someone nearby needs help.</p>
          <div className="auth-note"><span aria-hidden="true">♥</span> Every connection can make a difference.</div>
        </section>

        <section className="auth-card" aria-labelledby="login-heading">
          <div className="auth-card-kicker">WELCOME BACK</div>
          <h2 id="login-heading">Log in</h2>
          <p>Enter your details to continue.</p>
          <form onSubmit={handleSubmit}>
            <label className="auth-field" htmlFor="login-email">Email address
              <input id="login-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
            </label>
            <label className="auth-field" htmlFor="login-password">Password
              <span className="auth-password-wrap">
                <input id="login-password" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" required />
                <button
                  className="auth-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>
            <button className="auth-submit" type="submit">Log in <span aria-hidden="true">→</span></button>
            {submitted && <p className="auth-status" role="status">Login is ready to connect once authentication is set up.</p>}
          </form>
          <p className="auth-signup">New to Bloody Buddy? <Link to="/signup">Create an account</Link></p>
        </section>
      </div>
    </main>
  );
};

export default Login;
