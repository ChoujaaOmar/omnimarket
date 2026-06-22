import React, { useState } from "react";
import FormField from "./FormField";
import "./Forms.css";
import axios from "axios";
import api from "../Api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { NavLink } from "react-router-dom";
export default function LoginForm() {
    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });
    const auth = useAuth();
    const navigate = useNavigate();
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
        try {
            const data = await api.post("/api/login", formData);
            if (data.user) {
                auth.login(data.user);
                setSuccess(true);
                setFormData({ username: "", password: "" });
                navigate("/");
            } else {
                setError(data.message || "Login failed.");
            }
        } catch (err) {
            setError("Server error. Could not connect to the database.");
        }
    };

    return (
        <div className="form-container">
            <h2 className="form-title">Login</h2>

            {error && <div className="alert alert-error">{error}</div>}
            {success && (
                <div className="alert alert-success">
                    Account login successfully!
                </div>
            )}
            <form onSubmit={handleSubmit} className="form">
                <FormField
                    id="username"
                    name="username"
                    label="Username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter your username"
                    required
                ></FormField>

                <FormField
                    id="password"
                    name="password"
                    label="Password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    required
                ></FormField>

                <button type="submit" className="form-button">
                    Login
                </button>
               
            </form>
                    <NavLink to="/register">Register</NavLink>
        </div>
    );
}
