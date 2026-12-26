import { useNavigate } from "react-router-dom";

const Navbar = () => {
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
            <button onClick={() => {
                navigate("/login");
            }}  className="login">
            Login <span>↗</span>
            </button>
        </header>
    )
}

export default Navbar;