import React from "react";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";
import { NavLink } from "react-router-dom";

export default function Dashboard() {
    const { user } = useAuth();

    return (
        <>
            {user && (
                <div className="dashboard-container">
                    <main className="dashboard-content">
                        <header className="dashboard-header">
                            <h1 className="welcome-title">
                                Welcome to Your Dashboard,{" "}
                                <span className="user-highlight">
                                    {user.username}
                                </span>
                            </h1>
                            <p className="subtitle">
                                Your registration was successful. Welcome to
                                your main control panel.
                            </p>
                        </header>

                        <section className="dashboard-grid">
                            <div className="card text-card">
                                <div>
                                    <h3>Profile</h3>

                                    <span className="status-badge">Active</span>
                                </div>
                                <p className="card-detail">
                                    Registered Email:{" "}
                                    <strong>{user.email}</strong>
                                </p>
                                <NavLink to="/profile">See All</NavLink>
                            </div>
                            <div className="card">
                                <h3>Getting Started</h3>
                                <p>
                                    Explore your settings profile panel to
                                    customize your experience or set up security
                                    preferences.
                                </p>
                            </div>

                            <div className="card">
                                <h3>Recent Activity</h3>
                                <p className="placeholder-text">
                                    No recent activity logs found. Start
                                    exploring!
                                </p>
                            </div>
                        </section>
                    </main>
                </div>
            )}
        </>
    );
}
