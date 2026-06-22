import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import FormField from "./FormField";
import "./Forms.css";
import axios from "axios";
import api from "../Api";
import { useNavigate } from "react-router-dom";
import { NavLink } from "react-router-dom";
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
            setError("Server error. Could not connect to the database." + err);
        }
    };

    return (
        <div className="form-container">
            <h2 className="form-title">Create an Account</h2>

            {error && <div className="alert alert-error">{error}</div>}
            {success && (
                <div className="alert alert-success">
                    Account registered successfully!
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
                    id="email"
                    name="email"
                    label="Email Address"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                >
                    {" "}
                </FormField>

                <FormField
                    id="password"
                    name="password"
                    label="Password"
                    type="text"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    required
                ></FormField>

                <button type="submit" className="form-button">
                    Register User
                </button>
          
            </form>
                    <NavLink to="/login">Login</NavLink>
        </div>
    );
}
