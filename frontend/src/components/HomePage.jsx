import React from "react";
import "./HomePage.css";
import { useAuth } from "../context/AuthContext";
import LoginForm from "./LogoutForm";

export default function HomePage() {
    const { user } = useAuth();
  
    return (
        <>
            {user && (
                <div className="home-container">
                    <main className="majin-content">
                        <header className="main-header">
                            <h1 className="welcome-title">
                                Welcome to Your Dashboard {user?.username}
                            </h1>
                            <p className="subtitle">
                                Your registration was successful. Welcome to
                                your new dashboard.
                            </p>
                        </header>
                        <section className="dashboard-grid">
                            <div className="card text-card">
                                <h3>Account Status</h3>
                                <p className="status-badge">Active Verified</p>
                                <p className="card-detail">
                                    Registered Email:{" "}
                                    <strong>{user?.email}</strong>
                                </p>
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
                                <h3>Recent Activities</h3>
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
