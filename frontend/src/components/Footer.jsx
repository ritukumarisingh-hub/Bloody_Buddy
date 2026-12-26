const Footer = () => {
    return (
        <footer>
        <div className="footer-main">
          <div className="footer-brand">
            <a className="brand" href="#home">
              <img className="brand-drop" src="/logo_white.svg" alt="Bloody Buddy" />
            </a>
            <p>
              Connecting blood donors with people
              <br /> who need them nearby.
            </p>
          </div>
          <div>
            <strong>EXPLORE</strong>
            <a href="#home">Home</a>
            <a href="#community">Community</a>
            <a href="#reviews">Reviews</a>
            <a href="#feedback">Feedback</a>
          </div>
          <div>
            <strong>CONTACT</strong>
            <a href="mailto:hello@bloodybuddy.example">
              hello@bloodybuddy.example
            </a>
            <small>Sample contact address</small>
          </div>
          <div>
            <strong>NEED URGENT HELP?</strong>
            <p>
              In a medical emergency, call
              <br /> your local emergency number.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Bloody Buddy</span>
          <span>Donor search is not an emergency service.</span>
        </div>
      </footer>
 
    );
}

export default Footer;

