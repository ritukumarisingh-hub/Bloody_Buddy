import { useState } from "react";
import { saveReviews } from "../services/reviewsService";
const Feedback = ({setReviews}) => {
    const [sent, setSent] = useState(false);
    const submitFeedback = async (event) => {
      try{
         event.preventDefault();
        const formData= new FormData(event.currentTarget);
        const payload={
          name:formData.get("name"),
          email:formData.get("email"),
          feedback:formData.get("feedback")
        };
        await saveReviews(payload);
        setReviews(prev => ([...prev,{
          ...payload
        }]))
      
        setSent(true);
      }
      catch(e){
        console.log(e);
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