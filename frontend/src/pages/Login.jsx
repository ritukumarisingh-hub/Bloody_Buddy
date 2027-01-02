import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/userService";
import { enableNotification } from "../config/enableNotification";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async(event) => {
    event.preventDefault();
    setStatus("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const result = await loginUser({
        email: formData.get("email"),
        password: formData.get("password"),
      });

      if (!result?.token) {
        throw new Error(typeof result === "string" ? result : "Login failed. Please try again.");
      }

      localStorage.setItem("token", result.token);
      localStorage.setItem("user",JSON.stringify(result.user));
      navigate("/");
      await enableNotification(result.user._id);
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || "Unable to log in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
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
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Logging in…" : "Log in"} <span aria-hidden="true">→</span>
            </button>
            {status && <p className="auth-status" role="alert">{status}</p>}
          </form>
          <p className="auth-signup">New to Bloody Buddy? <Link to="/signup">Create an account</Link></p>
        </section>
      </div>
    </main>
  );
};

export default Login;
