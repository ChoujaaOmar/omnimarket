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
        <nav className={`navbar ${!user ? "hideNav" : ""}`}>
            <div className="nav-inner">
                <div className="nav-logo">
                    My<span>Site</span>
                </div>

                {user?.role === "buyer" ? (
                    <div className="nav-links">
                        <NavLink
                            to={user.role ? "" : "/"}
                            end
                            style={{
                                pointerEvents: !user ? "none" : "auto",
                                opacity: !user ? 0.4 : 1,
                                cursor: !user ? "not-allowed" : "pointer",
                            }}
                            onClick={(e) => {
                                if (!user) {
                                    e.preventDefault();
                                }
                            }}
                        >
                            <span>Home</span>
                        </NavLink>

                        <NavLink
                            to={!user ? "" : "/dashboard"}
                            end
                            style={{
                                pointerEvents: !user ? "none" : "auto",
                                opacity: !user ? 0.4 : 1,
                                cursor: !user ? "not-allowed" : "pointer",
                            }}
                            onClick={(e) => {
                                if (!user) {
                                    e.preventDefault();
                                }
                            }}
                        >
                            <span>Dashboard</span>
                        </NavLink>
                        <NavLink to="/profile" className="profile-link">
                            Profile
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
                    </div>
                ) : (
                    <div className="nav-links">
                        <NavLink
                            to={!user ? "" : "/vendor/dashboard"}
                            end
                            style={{
                                pointerEvents: !user ? "none" : "auto",
                                opacity: !user ? 0.4 : 1,
                                cursor: !user ? "not-allowed" : "pointer",
                            }}
                            onClick={(e) => {
                                if (!user) {
                                    e.preventDefault();
                                }
                            }}
                        >
                            <span>Dashboard</span>
                        </NavLink>
                        <NavLink
                            to={!user ? "" : "/vendor/form"}
                            end
                            style={{
                                pointerEvents: !user ? "none" : "auto",
                                opacity: !user ? 0.4 : 1,
                                cursor: !user ? "not-allowed" : "pointer",
                            }}
                            onClick={(e) => {
                                if (!user) {
                                    e.preventDefault();
                                }
                            }}
                        >
                            <span>Form</span>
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
                    </div>
                )}
            </div>
        </nav>
    );
}
