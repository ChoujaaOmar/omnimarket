import React, { useState } from "react";
import FormField from "./FormField";
import { Link } from "react-router-dom";

import "./Form.css";
import axios from "axios";
import api from "../Api";
import { useAuth } from "../context/AuthContext";
export default function LogoutBtn() {
    const auth = useAuth();

    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log(auth.user)
        if (auth.user.role === "vendor") return auth.logout();
        try {
            const data = await api.post("/api/logout", {
                username: auth.user.username,
            });
            if (data) {
                auth.setNotification((pre) => {
                    return {
                        ...pre,
                        id: "",
                        message: "",
                    };
                });
                auth.logout();
            } else {
                setError(data.message || "Logout failed.");
            }
        } catch (err) {
            setError("Server error. Could not connect to the database.");
        }
    };

    return (
        <a id="logoutBtn" onClick={handleSubmit}>
            logout
        </a>
    );
}
