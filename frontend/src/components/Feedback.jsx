import { useEffect, useRef, useState } from "react";
import { saveReviews } from "../services/reviewsService";
const Feedback = ({setReviews}) => {
    const [sent, setSent] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const submissionLock = useRef(false);
    const successTimer = useRef(null);

    useEffect(() => () => window.clearTimeout(successTimer.current), []);

    const submitFeedback = async (event) => {
      event.preventDefault();
      if (submissionLock.current || sent) return;

      const form = event.currentTarget;
      submissionLock.current = true;
      setIsSubmitting(true);
      setSubmitError("");

      try {
        const formData = new FormData(form);
        const payload={
          name:formData.get("name"),
          email:formData.get("email"),
          feedback:formData.get("feedback")
        };
        await saveReviews(payload);
        setReviews((previous) => [...previous, payload]);
        form.reset();
        setSent(true);
        successTimer.current = window.setTimeout(() => setSent(false), 900);
      } catch (error) {
        setSubmitError("Feedback couldn’t be sent. Please try again.");
        console.error("Could not submit feedback", error);
      } finally {
        submissionLock.current = false;
        setIsSubmitting(false);
      }
    };
    return(
        <section className="feedback" id="feedback">
        <div className="feedback-inner">
          <div className="feedback-copy">
            <div className="section-kicker"> FEEDBACK</div>
            <h2>
              Help us make
              <br />
              <em>donor search better.</em>
            </h2>
            <p>
              Tell us what worked, what got in your way, or what you wish you
              could do on Bloody Buddy.
            </p>
            <div className="privacy-note">
              ♧ &nbsp; Please don’t include private medical information.
            </div>
          </div>
          <form className="feedback-card" onSubmit={submitFeedback}>
            {sent ? <div className="feedback-success" role="status">
              <span className="feedback-success-icon" aria-hidden="true">✅ 💖</span>
              <h3>Feedback submitted</h3>
              <p>Thank you for your feedback!</p>
            </div> : <>
            <h3>Share your feedback</h3>
            <div className="feedback-fields">
              <label>
                Name 
                <input placeholder="Your name" name="name" required/>
              </label>
              <label>
                Email 
                <input type="email" placeholder="you@example.com"  name="email"
                required/>
              </label>
            </div>
            <label>
              Feedback
              <textarea
                placeholder="What would you like us to know?"
                required name="feedback"
              />
            </label>
            <button className="find-btn" type="submit" disabled={isSubmitting || sent}>
              {isSubmitting ? "Sending feedback…" : sent ? "Feedback sent" : "Send feedback"} <span>→</span>
            </button>
            {submitError && <p className="search-result" role="alert">{submitError}</p>}
            </>}
          </form>
        </div>
      </section>
    )
}
export default Feedback;
