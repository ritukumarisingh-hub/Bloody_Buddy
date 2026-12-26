import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useState } from "react";
import Feedback from "../components/Feedback";
import Reviews from "../components/Reviews";
import Community from "../components/Community";

const types = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];
const Home = () => {
    const [bloodType, setBloodType] = useState("");
    const [location, setLocation] = useState("");
    const [searched, setSearched] = useState(false);
    


    const submitSearch = (event) => {
        event.preventDefault();
        setSearched(true);
    };

    

    return(
        <main>
      <Navbar />
      <section className="hero" id="home">
        <div className="hero-inner">
          <div className="intro">
            <div className="eyebrow">
              <span>⌁</span> THE LOCAL BLOOD DONOR NETWORK
            </div>
            <h1>
              Find a blood
              <br />
              <em>donor nearby.</em>
            </h1>
            <p className="lead">
              Enter the blood type you need and your location to look
              <br className="desktop" /> for nearby donors.
            </p>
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
      <Community/>
      <Reviews />
      <Feedback />
      <Footer />
    </main>
    )
}

export default Home;
