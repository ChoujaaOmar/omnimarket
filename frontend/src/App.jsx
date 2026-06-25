import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterForm from "./components/RegisterForm";
import LoginForm from "./components/LoginForm";
import Home from "./components/Home";
import { useAuth } from "./context/AuthContext";
import LogoutForm from "./components/Logoutbtn";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import Notification from "./components/Notification";
import "./app.css";
import api from "./Api";
export default function App() {
    const auth = useAuth();

    return (
        <div className="app-container">
            <BrowserRouter>
                <Notification></Notification>
                <Navbar></Navbar>
                <Routes>
                    <Route path="/" element={auth.user ? <Home /> : ""} />
                    <Route path="/login" element={<LoginForm />} />
                    <Route path="/register" element={<RegisterForm />}></Route>
                    <Route
                        path="/dashboard"
                        element={auth.user ? <Dashboard /> : ""}
                    ></Route>
                </Routes>
            </BrowserRouter>
        </div>
    );
}
