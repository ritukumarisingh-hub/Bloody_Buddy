import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../services/userService";
import { enableNotification } from "../config/enableNotification";

const bloodGroups = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];

const validatePasswords = (form) => {
  const password = form.elements.namedItem("password");
  const confirmPassword = form.elements.namedItem("confirmPassword");
  const passwordsMatch = password.value === confirmPassword.value;

  confirmPassword.setCustomValidity(
    passwordsMatch ? "" : "Passwords do not match.",
  );

  return passwordsMatch;
};

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async(event) => {
    try{
      event.preventDefault();
      const form = event.currentTarget;
      const passwordsMatch = validatePasswords(form);
      const formIsValid = form.reportValidity();
      if (!passwordsMatch || !formIsValid) return;

      const formData = new FormData(form);
      const payload = {
        name: formData.get("name"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        address: formData.get("address"),
        city: formData.get("city"),
        state: formData.get("state"),
        pincode: formData.get("pincode"),
        password: formData.get("password"),
        date_of_birth: formData.get("date_of_birth"),
        blood_group: formData.get("blood_group")
      }
      const response = await signupUser(payload);
      localStorage.setItem("token",response.token);
      localStorage.setItem("user",JSON.stringify(response.user));
      navigate("/");
      await enableNotification(response.user._id);
    }
    catch(e)
    {
      console.log(e);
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

      <div className="auth-content auth-content-signup">
        <section className="auth-intro" aria-labelledby="signup-title">
          <span className="eyebrow"><span aria-hidden="true">✦</span> THE LOCAL BLOOD DONOR NETWORK</span>
          <h1 id="signup-title">Be there<br /><em>for someone.</em></h1>
          <p>Join your local donor community. Your details help people find the right match when they need it.</p>
          <div className="auth-note"><span aria-hidden="true">♥</span> A little of your time can mean a lot.</div>
        </section>

        <section className="auth-card auth-card-signup" aria-labelledby="signup-heading">
          <div className="auth-card-kicker">JOIN THE COMMUNITY</div>
          <h2 id="signup-heading">Create your account</h2>
          <p>Fill in your details to get started.</p>
          <form onSubmit={handleSubmit}>
            <div className="signup-fields">
              <label className="auth-field" htmlFor="signup-name">Full name
                <input id="signup-name" name="name" type="text" placeholder="Your name" autoComplete="name" required />
              </label>
              <label className="auth-field" htmlFor="signup-phone">Phone number
                <input id="signup-phone" name="phone" type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} title="Enter exactly 10 digits." placeholder="Your phone number" autoComplete="tel" required />
              </label>
              <label className="auth-field signup-field-wide" htmlFor="signup-address">Address
                <input id="signup-address" name="address" type="text" placeholder="Street address" autoComplete="street-address" required />
              </label>
              <label className="auth-field" htmlFor="signup-city">City
                <input id="signup-city" name="city" type="text" placeholder="Your city" autoComplete="address-level2" required />
              </label>
              <label className="auth-field" htmlFor="signup-state">State
                <input id="signup-state" name="state" type="text" placeholder="Your state" autoComplete="address-level1" required />
              </label>
              <label className="auth-field" htmlFor="signup-pincode">Pincode
                <input id="signup-pincode" name="pincode" type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} title="Enter exactly 6 digits." autoComplete="postal-code" placeholder="Postal code" required />
              </label>
              <label className="auth-field" htmlFor="signup-date-of-birth">Date of birth
                <input id="signup-date-of-birth" name="date_of_birth" type="date" autoComplete="bday" required />
              </label>
              <label className="auth-field" htmlFor="signup-blood-group">Blood group
                <select id="signup-blood-group" name="blood_group" defaultValue="" required>
                  <option value="" disabled>Select group</option>
                  {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
                </select>
              </label>
              <label className="auth-field signup-field-wide" htmlFor="signup-email">Email address
                <input id="signup-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
              </label>
              <label className="auth-field" htmlFor="signup-password">Password
                <span className="auth-password-wrap">
                  <input id="signup-password" name="password" type={showPassword ? "text" : "password"} placeholder="Create a password" autoComplete="new-password" required />
                  <button className="auth-password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>{showPassword ? "Hide" : "Show"}</button>
                </span>
              </label>
              <label className="auth-field" htmlFor="signup-confirm-password">Confirm password
                <span className="auth-password-wrap">
                  <input id="signup-confirm-password" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} placeholder="Re-enter password" autoComplete="new-password" onChange={(event) => event.currentTarget.setCustomValidity("")} required />
                  <button className="auth-password-toggle" type="button" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} aria-pressed={showConfirmPassword}>{showConfirmPassword ? "Hide" : "Show"}</button>
                </span>
              </label>
            </div>
            <button className="auth-submit" type="submit">Create account <span aria-hidden="true">→</span></button>
          </form>
          <p className="auth-signup">Already have an account? <Link to="/login">Log in</Link></p>
        </section>
      </div>
    </main>
  );
};

export default Signup;
