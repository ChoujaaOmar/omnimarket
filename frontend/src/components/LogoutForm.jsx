import React, { useState } from "react";
import FormField from "./FormField";
import { Link } from "react-router-dom";

import "./Forms.css";
import axios from "axios";
import api from "../Api";
import { useAuth } from "../context/AuthContext";
export default function LoginForm() {
    const auth = useAuth();

    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await api.post("/api/logout");
            if (data) {
                auth.logout();
            } else {
                setError(data.message || "Logout failed.");
            }
        } catch (err) {
            setError("Server error. Could not connect to the database.");
        }
    };

    return (
        <div className="form-container">
            <h2 className="form-title">logout</h2>

            {error && <div className="alert alert-error">{error}</div>}

            {auth.user ? (
                <form onSubmit={handleSubmit} className="form">
                    <button type="submit" className="form-button">
                        logout
                    </button>
                </form>
            ) : (
                <Link to="/">Home</Link>
            )}
        </div>
    );
}
