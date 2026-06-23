import { NavLink } from "react-router-dom";
import "./Navbar.css"; // Import the CSS file
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import LogoutBtn from "./Logoutbtn";

export default function Navbar() {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const toRegister = window.location.pathname === "/register";
        if (!user && !toRegister) {
            navigate("/login", { replace: true });
        }
    }, [user, navigate]);

    return (
        <nav className="navbar">
            <div className="nav-inner">
                <div className="nav-logo">
                    My<span>Site</span>
                </div>

                <div className="nav-links">
                    <NavLink to="/" end>
                        <span>Home</span>
                    </NavLink>

                    {user ? (
                        <div className="nav-logout-wrapper">
                            <LogoutBtn />
                        </div>
                    ) : (
                        <NavLink to="/login">
                            <span>Login</span>
                        </NavLink>
                    )}

                    <NavLink to="/dashboard">
                        <span>Dashboard</span>
                    </NavLink>
                </div>
            </div>
        </nav>
    );
}
