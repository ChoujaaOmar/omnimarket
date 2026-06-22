import { NavLink } from "react-router-dom";
import "./Navbar.css"; // Import the CSS file
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import LogoutBtn from "./Logoutbtn"
export default function Navbar() {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // If conition is not met, redirect them
        const toRegister = (window.location.pathname === "/register");
       
        if (!user && !toRegister) {
            // { replace: true } prevents them from clicking "Back" to this page
            navigate("/login", { replace: true });
        }
    }, [user, navigate]);
    return (
        <nav className="navbar">
            <div className="nav-logo">MySite</div>
            <div className="nav-links">
                <NavLink to="/" end>
                    Home
                </NavLink>
                {user ? (
                    <LogoutBtn/>
                ) : (
                    <NavLink to="/login">login</NavLink>
                )}
                <NavLink to="/dashboard">Dashboard</NavLink>
            </div>
        </nav>
    );
}
