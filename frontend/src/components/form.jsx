import React, { useState } from "react";
import FormField from "./FormField";
import { useAuth } from "../context/AuthContext";
import { useNavigate, NavLink } from "react-router-dom";
import api from "../Api";
import "./form.css";

export default function Form({ type = "register" }) {
    const { login, setCart, setNotification, user } = useAuth();
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        email: "",
    });
    const FIELDS = ["username", "email", "password"];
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
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const role = user?.role || "buyer";
            console.log(
                "from ",
                type,
                "   role:  ",
                role,
                "     user.role",
                user?.role,
            );
            const { message, data = null } = await api.post(
                `/api/${role}/${type}`,
                formData,
            );

            if (data?.user) {
                setFormData({ username: "", email: "", password: "" });
                login(data.user);
                if (data?.cart?.length !== 0) setCart(data.cart);
                navigate("/");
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
                    {FIELDS.map((f) => {
                        if (type === "login" && f === "email") return;
                        return (
                            <FormField
                                key={f}
                                id={f}
                                name={f}
                                label={
                                    f[0].toUpperCase() +
                                    f.slice(1).toLowerCase()
                                }
                                type={f === "email" ? "email" : "text"}
                                value={formData[f]}
                                onChange={handleChange}
                                placeholder={`Enter...`}
                                required
                            />
                        );
                    })}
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
