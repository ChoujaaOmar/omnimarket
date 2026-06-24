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
        setError("");
        try {
            const { message, data } = await api.post("/api/register", formData);
            console.log("from registerFrom", message, data);
            if (data) {
                const { password, ...info } = formData;
                auth.setNotifaction({
                    id: null,
                    message,
                    type: "success",
                    position: "top-center",
                });
                console.log("from insider registerFrom", message, data);
                setFormData({ username: "", email: "", password: "" });
                auth.login({ ...info, role: "admin" });
                navigate("/");
            } else {
                console.log("message : " , message)
                setError(message || "Registration failed.");
                  auth.setNotifaction({
                      id: null,
                      message,
                      type: "error",
                      position: "top-center",
                  });
            }
        } catch (err) {
            console.log("from the registefomr.jsx: ", err);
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
                        type="text"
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
