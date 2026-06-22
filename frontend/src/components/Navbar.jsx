import { Link } from "react-router-dom";
import "./Navbar.css"
export default function Navbar() {
    return (
        <nav>
            {/* Navigates to the homepage */}
            <Link to="/">Home</Link>

            <Link to="/logout">Logout</Link>
        </nav>
    );
}
