import { Link, useNavigate } from "react-router-dom";

const Navbar = ({isLoggedIn}) => {
    const navigate = useNavigate();
    return (
        <header className="topbar">
            <a className="brand" href="#home">
            <img className="logo" src="/logo.svg" alt="Bloody Buddy Logo" />
            </a>
            <nav>
            <a href="#home">Home</a>
            <a href="#community">Community</a>
            <a href="#reviews">Reviews</a>
            <a href="#feedback">Feedback</a>
            </nav>
            {isLoggedIn 
            ? <Link className="nav-profile" to="/profile" aria-label="Open your profile">
                <span className="nav-profile-avatar" aria-hidden="true">BB</span>
                <span className="nav-profile-copy">
                    <span className="nav-profile-name">My profile</span>
                    <span className="nav-profile-detail">Donor account</span>
                </span>
                <span className="nav-profile-arrow" aria-hidden="true">›</span>
              </Link>
            :<button onClick={() => {
                navigate("/login");
            }}  className="login">
            Login <span>↗</span>
            </button>}
        </header>
    )
}

export default Navbar;
