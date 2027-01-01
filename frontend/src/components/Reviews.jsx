import { useEffect, useRef } from "react";
import { getReviews } from "../services/reviewsService";

const reviews = [
  { name: "Aisha K.", role: "DONOR · O+", quote: "I had been meaning to donate for months. Finding a nearby request that matched my blood type made it much easier to take the first step." },
  { name: "Rohan M.", role: "FAMILY MEMBER · B+", quote: "When my dad needed blood, the location search helped us understand where to start. It made a stressful day feel a little more manageable." },
  { name: "Meera S.", role: "COMMUNITY VOLUNTEER", quote: "Our local group can quickly share a request with people in the right area. It gives us a clearer way to organize and follow up." },
  { name: "Arjun P.", role: "DONOR · A−", quote: "I didn’t realize there was a need so close to home. The process was straightforward, and I was able to connect with the family directly." },
  { name: "Nisha R.", role: "RECIPIENT’S FAMILY · O−", quote: "We were looking for a rare blood type and didn’t know who to contact. Seeing nearby donor availability gave us a useful place to begin." },
  { name: "Kabir D.", role: "REGULAR DONOR · AB+", quote: "I appreciate being able to check requests when my schedule allows. It helps me make a practical plan to donate instead of putting it off." },
  { name: "Priya T.", role: "HOSPITAL VOLUNTEER", quote: "Having requests and donor details organized by blood group and location makes it easier to coordinate with families during busy shifts." },
];

const Reviews = ({reviews,setReviews}) => {
  const trackRef = useRef(null);

  const moveSlider = (direction) => {
    const track = trackRef.current;
    const card = track?.querySelector(".review-card");
    if (!track || !card) return;

    const distance = card.getBoundingClientRect().width + 16;
    const loopWidth = distance * reviews.length;
    if (direction < 0 && track.scrollLeft <= 0) track.scrollLeft = loopWidth;
    if (direction > 0 && track.scrollLeft >= loopWidth) track.scrollLeft -= loopWidth;
    track.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const timer = window.setInterval(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
          track.matches(":hover") || track.contains(document.activeElement)) return;

      const card = track.querySelector(".review-card");
      if (!card) return;
      const distance = card.getBoundingClientRect().width + 16;
      const loopWidth = distance * reviews.length;
      if (track.scrollLeft >= loopWidth) track.scrollLeft -= loopWidth;
      track.scrollBy({ left: distance, behavior: "smooth" });
    }, 4000);

    return () => window.clearInterval(timer);
  }, []);


  const loadReviews = async () => {
    try{
      const reviews = await getReviews();
      setReviews(reviews);
    }
    catch(e)
    {
      console.log(e);
    }
  }

  useEffect(() => {
    loadReviews();
    
  },[])

  return (
    <section className="reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="reviews-top">
        <div>
          <div className="section-kicker">COMMUNITY STORIES</div>
          <h2 id="reviews-title">In their <em>own words.</em></h2>
        </div>
        <div className="reviews-controls">
          <p><strong>Illustrative stories</strong><br />Examples of how people might use Bloody Buddy.</p>
          <div className="review-arrows" aria-label="Review slider controls">
            <button type="button" onClick={() => moveSlider(-1)} aria-label="Previous reviews">←</button>
            <button type="button" onClick={() => moveSlider(1)} aria-label="Next reviews">→</button>
          </div>
        </div>
      </div>
      <div className="review-slider" ref={trackRef} aria-label="Community review stories" tabIndex="0">
        {[...reviews, ...reviews].map((review, index) => (
          <article className="review-card" key={`${review.name}-${index}`} aria-hidden={index >= reviews.length}>
            <div className="review-card-top"><span className="review-quote" aria-hidden="true">“</span></div>
            <p>{review.feedback}</p>
            <div className="review-person"><span className="review-avatar" aria-hidden="true">{review.name.charAt(0)}</span><div><strong>{review.name}</strong><small>{review.email}</small></div></div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Reviews;
