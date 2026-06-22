import React, { useState } from "react";
import FormField from "./FormField";
import { useAuth } from "../context/AuthContext";
import { useNavigate, NavLink } from "react-router-dom";
import api from "../Api";
import "./Forms.css"; // Uses the exact same unified stylesheet

export default function RegisterForm() {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
    });
    const navigate = useNavigate();
    const auth = useAuth();
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(""); // Clear previous errors
        try {
            const data = await api.post("/api/register", formData);
            if (data && data.message === "done") {
                const { password, ...info } = formData;
                setSuccess(true);
                setFormData({ username: "", email: "", password: "" });
                auth.login({ ...info, role: "admin" });
                navigate("/");
            } else {
                setError(data.message || "Registration failed.");
            }
        } catch (err) {
            setError("Server error. Could not connect to the database.");
        }
    };

    return (
        <div className="auth-page-wrapper">
            <div className="form-container">
                <h2 className="form-title">Create an Account</h2>
                <p className="form-subtitle">
                    Join us today! Please fill in your details.
                </p>

                {error && <div className="alert alert-error">{error}</div>}
                {success && (
                    <div className="alert alert-success">
                        Account registered successfully!
                    </div>
                )}

                <form onSubmit={handleSubmit} className="form-element">
                    <FormField
                        id="username"
                        name="username"
                        label="Username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="Enter your username"
                        required
                    />

                    <FormField
                        id="email"
                        name="email"
                        label="Email Address"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        required
                    />

                    <FormField
                        id="password"
                        name="password"
                        label="Password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create a password"
                        required
                    />

                    <button type="submit" className="form-button">
                        Register User
                    </button>
                </form>

                <div className="form-footer">
                    <span>Already have an account? </span>
                    <NavLink to="/login" className="form-link">
                        Login
                    </NavLink>
                </div>
            </div>
        </div>
    );
}
