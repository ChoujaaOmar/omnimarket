import React, { useState } from "react";
import FormField from "./FormField";
import { useAuth } from "../context/AuthContext";
import { useNavigate, NavLink } from "react-router-dom";
import api from "../Api";
import "./Forms.css"; // Shared unified form styles

export default function LoginForm() {
    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });
    const auth = useAuth();
    const navigate = useNavigate();
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const { data, message } = await api.post("/api/login", formData);
            if (data.user) {
                auth.login(data.user);
                auth.setCart([...data.cart]);
                auth.setNotifaction((pre) => {
                    return {
                        ...pre,
                        id: data.user.username,
                        message,
                        type: "success",
                        position: "top-center",
                    };
                });
                setFormData({ username: "", password: "" });
                navigate("/");
            } else {
                // setError(message || "Login failed.");

                auth.setNotifaction((pre) => {
                    return {
                        ...pre,
                        id: "",
                        message,
                        type: "error",
                        position: "top-center",
                    };
                });
            }
        } catch (err) {
            // setError("Server error. Could not connect to the database.");
            auth.setNotifaction((pre) => {
                return {
                    ...pre,
                    id: "",
                    message: "Server error. Could not connect to the database",
                    type: "error",
                    position: "top-center",
                };
            });
        }
    };

    return (
        <div className="auth-page-wrapper">
            <div className="form-container">
                <h2 className="form-title">Welcome Back</h2>
                <p className="form-subtitle">
                    Please enter your details to sign in.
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
                        id="password"
                        name="password"
                        label="Password"
                        type="text"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter your password"
                        required
                    />

                    <button type="submit" className="form-button">
                        Sign In
                    </button>
                </form>

                <div className="form-footer">
                    <span>Don't have an account? </span>
                    <NavLink to="/register" className="form-link">
                        Register
                    </NavLink>
                </div>
            </div>
        </div>
    );
}
