import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useState } from "react";
import Feedback from "../components/Feedback";
import Reviews from "../components/Reviews";
import Community from "../components/Community";
import { useEffect } from "react";
import GetDonorModal from "../components/GetDonorModal";
import { useNavigate } from "react-router-dom";

const types = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];
const heroCopy = "Find a blood donor nearby.";
const heroAnimatedPhrase = "donor nearby.";
const Home = () => {
    const [bloodType, setBloodType] = useState("");
    const [location, setLocation] = useState("");
    const [searched, setSearched] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [requestSubmitted, setRequestSubmitted] = useState(false);
    const [typedHero, setTypedHero] = useState("");
    const [reviews, setReviews]= useState([]);
    const navigate = useNavigate();

    useEffect(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setTypedHero(heroAnimatedPhrase);
        return undefined;
      }
      let index = 0;
      const timer = window.setInterval(() => {
        index += 1;
        setTypedHero(heroAnimatedPhrase.slice(0, index));
        if (index >= heroAnimatedPhrase.length) window.clearInterval(timer);
      }, 48);
      return () => window.clearInterval(timer);
    }, []);

    useEffect(()=>{
      const token = localStorage.getItem("token");
      if(token)
      {
        setIsLoggedIn(true);
      }
      else 
      {
        setIsLoggedIn(false);
      }
    },[])

    const submitSearch = (event) => {
      event.preventDefault();
      setSearched(true);
    };

    const handleDonorSearchClick = () => { 
      if(!isLoggedIn)
      {
        navigate("/login");
        return;
      }
      setRequestSubmitted(false);
      setIsRequestModalOpen(true); 
    }

    useEffect(() => {
      if (!isRequestModalOpen) return undefined;
      const handleKeyDown = (event) => {
        if (event.key === "Escape") setIsRequestModalOpen(false);
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isRequestModalOpen]);

    

    return(
        <main>
      <Navbar isLoggedIn={isLoggedIn} />
      <section className="hero" id="home">
        <div className="hero-inner">
          <div className="intro">
            <div className="eyebrow">
              <span>⌁</span> THE LOCAL BLOOD DONOR NETWORK
            </div>
            <h1>
              <span className="typing-sr-only">{heroCopy}</span>
              <span aria-hidden="true">Find a blood<br /><em className="typing-phrase">{typedHero}</em></span>
            </h1>
            <p className="lead">
              Tell us what you need and we’ll help you connect
              <br className="desktop" /> with a nearby donor.
            </p>
            <div className="home-donor-cta-wrap">
              <span className="home-donor-cta-kicker"><i /> NEED A DONOR?</span>
              <button className="home-donor-cta" type="button" onClick={handleDonorSearchClick}>
                <span>Find a donor</span>
                <span className="home-donor-cta-arrow" aria-hidden="true">→</span>
              </button>
              <span className="home-donor-cta-note">Share a few details to get started</span>
            </div>
            <form className="search-card" onSubmit={submitSearch}>
              <div className="form-title">
                <strong>Get a donor</strong>
                <span>SEARCH BY BLOOD TYPE</span>
              </div>
              <div className="fields">
                <label>
                  Blood type
                  <select
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Select type
                    </option>
                    {types.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="location-label">
                  Your location
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City or postal code"
                    required
                  />
                </label>
                <button className="find-btn">
                  Find donors <span>→</span>
                </button>
              </div>
              {searched && (
                <p className="search-result" role="status">
                  Searching for {bloodType} donors near {location}…
                </p>
              )}
            </form>
            <p className="emergency">
              In a medical emergency, call your local emergency number.
            </p>
          </div>
          <div
            className="radar"
            aria-label="Animated donor radar visualization"
          >
            <div className="radar-grid"></div>
            <div className="radar-head">
              <span>
                <i /> DONOR RADAR
              </span>
              <span> LOCAL SEARCH</span>
            </div>
            <div className="radar-sweep"></div>
            <div className="ring ring-one"></div>
            <div className="ring ring-two"></div>
            <div className="ring ring-three"></div>
            <div className="ring ring-four"></div>
            <div className="pulse-glow"></div>
            <div className="drop-illustration">
              <img
                className="blood-drop-art"
                src="/figma-blood-drop.svg"
                alt=""
              />
              <img
                className="heartbeat-art"
                src="/figma-heartbeat.svg"
                alt=""
              />
            </div>
            <span className="donor-pin pin-one">
              <i />
              O−
            </span>
            <span className="donor-pin pin-two">
              <i />
              A+
            </span>
            <span className="donor-pin pin-three">
              <i />
              B+
            </span>
            <div className="nearby">
              <strong>NEARBY DONORS</strong>
              <br />
              Illustrative radar preview
            </div>
            <span className="crosshair">⌖</span>
          </div>
        </div>
      </section>
      {isRequestModalOpen && <GetDonorModal
        requestSubmitted={requestSubmitted}
        setIsRequestModalOpen={setIsRequestModalOpen}
        setRequestSubmitted={setRequestSubmitted}
      />}
      <Community/>
      <Reviews reviews={reviews} setReviews={setReviews} />
      <Feedback  setReviews={setReviews}/>
      <Footer />
    </main>
    )
}

export default Home;
