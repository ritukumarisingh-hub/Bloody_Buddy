import { useEffect, useRef } from "react";
import { getReviews } from "../services/reviewsService";
import { useState } from "react";

const getReviewKey = (review) => `${review.email}\n${review.name}\n${review.feedback}`;

const Reviews = ({ reviews = [], setReviews }) => {
  const trackRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const moveSlider = (direction) => {
    const track = trackRef.current;
    const card = track?.querySelector(".review-card");
    if (!track || !card) return;

    const distance = card.getBoundingClientRect().width + 16;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 1) return;
    if (direction < 0 && track.scrollLeft <= 1) {
      track.scrollTo({ left: maxScroll, behavior: "smooth" });
      return;
    }
    if (direction > 0 && track.scrollLeft >= maxScroll - 1) {
      track.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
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
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 1) return;
      if (track.scrollLeft >= maxScroll - 1) {
        track.scrollTo({ left: 0, behavior: "smooth" });
        return;
      }
      track.scrollBy({ left: distance, behavior: "smooth" });
    }, 4000);

    return () => window.clearInterval(timer);
  }, []);


  useEffect(() => {
    let isCurrent = true;
    const loadReviews = async () => {
      setIsLoading(true);
      setLoadError("");
      try {
        const fetchedReviews = await getReviews();
        if (!isCurrent) return;
        setReviews((currentReviews) => {
          const mergedReviews = [];
          const fetchedKeys = new Set();
          fetchedReviews.forEach((review) => {
            const key = getReviewKey(review);
            if (!fetchedKeys.has(key)) {
              mergedReviews.push(review);
              fetchedKeys.add(key);
            }
          });
          currentReviews.forEach((review) => {
            const key = getReviewKey(review);
            if (!fetchedKeys.has(key)) {
              mergedReviews.push(review);
              fetchedKeys.add(key);
            }
          });
          return mergedReviews;
        });
      } catch (error) {
        if (isCurrent) setLoadError("Reviews couldn’t be loaded. Please refresh to try again.");
        console.error("Could not load reviews", error);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };

    loadReviews();
    return () => { isCurrent = false; };
  }, [setReviews]);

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
        {isLoading && reviews.length === 0 && <p className="reviews-message" role="status">Loading community reviews…</p>}
        {!isLoading && loadError && <p className="reviews-message" role="alert">{loadError}</p>}
        {!isLoading && !loadError && reviews.length === 0 && <p className="reviews-message">No reviews yet. Be the first to share feedback.</p>}
        {reviews.map((review, index) => (
          <article className="review-card" key={`${getReviewKey(review)}-${index}`}>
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
