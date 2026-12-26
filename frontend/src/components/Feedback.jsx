import { useState } from "react";
const Feedback = () => {
    const [sent, setSent] = useState(false);
    const submitFeedback = (event) => {
        event.preventDefault();
        setSent(true);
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
            <h3>Share your feedback</h3>
            <div className="feedback-fields">
              <label>
                Name (optional)
                <input placeholder="Your name" />
              </label>
              <label>
                Email (optional)
                <input type="email" placeholder="you@example.com" />
              </label>
            </div>
            <label>
              Feedback
              <textarea
                placeholder="What would you like us to know?"
                required
              />
            </label>
            <button className="find-btn">
              {sent ? "Feedback sent" : "Send feedback"} <span>→</span>
            </button>
            {sent && (
              <p className="search-result" role="status">
                Thanks for sharing your feedback.
              </p>
            )}
          </form>
        </div>
      </section>
    )
}
export default Feedback;