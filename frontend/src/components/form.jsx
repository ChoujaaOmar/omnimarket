import React, { useState } from "react";
import FormField from "./FormField";
import { useAuth } from "../context/AuthContext";
import { useNavigate, NavLink } from "react-router-dom";
import api from "../Api";
import "./form.css";
import RoleSelector from "./RoleSelector";
export default function Form({ type = "register" }) {
    const { login, setCart, setNotification, user } = useAuth();
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        email: "",
        role: "buyer",
    });

    const FIELDS = ["username", "password", "email"];
    const OTHERTYPE = type === "register" ? "login" : "register";

    let ob = {
        title: "Create an Account.",
        subtitle: "Join us today! Please fill in your details.",
        submitText: "Register User",
        span: "Already have an account?",
    };
    if (type === "login") {
        ob = {
            title: "Welcome Back",
            subtitle: "Please enter your details to sign in.",
            submitText: "Log In",
            span: "Don't have an account?",
        };
    }

    const navigate = useNavigate();
    const handleChange = (e) => {
        if (e.target) {
            const { name, value } = e.target;
            setFormData((prevData) => ({
                ...prevData,
                [name]: value,
                key: Date.now(),
            }));
        } else {
            setFormData((prevData) => ({
                ...prevData,
                role: e,
                key: Date.now(),
            }));
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const role = formData.role || "buyer";
            console.log(role);
            const { message, data = null } = await api.post(
                `/api/${role}/${type}`,
                formData,
            );
            // console.log("data from form", data);
            if (data?.user) {
                setFormData({
                    username: "",
                    email: "",
                    password: "",
                    role: "",
                });

                if (data?.cart?.length !== 0) login(data.user, data.cart);
                if (data.user.role === "vendor")
                    return navigate("/vendor/dashboard");
                navigate(`/`);
                return;
            }
            throw new Error(
                message || "Server error. Could not connect to the database",
            );
        } catch (err) {
            setNotification((pre) => {
                return {
                    ...pre,
                    id: "",
                    message: err.message,
                    type: "error",
                    position: "top-center",
                    key: Date.now(),
                };
            });
        }
    };

    return (
        <div className="auth-page-wrapper">
            <div className="form-container">
                <h2 className="form-title">{ob.title}</h2>
                <p className="form-subtitle">{ob.subtitle}</p>

                <form onSubmit={handleSubmit} className="form-element">
                    {/* 1. Inputs Mesh Row Grid */}
                    <div className="form-fields-grid">
                        {FIELDS.map((f) => {
                            if (type === "login" && f === "email") return null;

                            return (
                                <FormField
                                    key={f}
                                    id={f}
                                    name={f}
                                    label={
                                        f[0].toUpperCase() +
                                        f.slice(1).toLowerCase()
                                    }
                                    type={
                                        f === "password"
                                            ? "text"
                                            : f === "email"
                                              ? "email"
                                              : "text"
                                    }
                                    value={formData[f]}
                                    onChange={handleChange}
                                    placeholder={`${f}...`}
                                    required
                                />
                            );
                        })}
                    </div>

                    {/* 2. Guard: Only render role selection for registration flow */}

                    <RoleSelector
                        onChange={(roleValue) =>
                            handleChange({
                                target: { name: "role", value: roleValue },
                            })
                        }
                    />

                    <button type="submit" className="form-button">
                        {ob.submitText}
                    </button>
                </form>

                <div className="form-footer">
                    <span>{ob.span} </span>
                    <NavLink to={`/${OTHERTYPE}`} className="form-link">
                        {OTHERTYPE}
                    </NavLink>
                </div>
            </div>
        </div>
    );
}
