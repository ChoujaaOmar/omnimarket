import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterForm from "./components/RegisterForm";
import LoginForm from "./components/LoginForm";
import Home from "./components/Home";
import { useAuth } from "./context/AuthContext";
import LogoutForm from "./components/Logoutbtn";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
function App() {
    const auth = useAuth();
    useEffect(() => {
        const wasRefreshing = sessionStorage.getItem("is_refreshing");

        if (!wasRefreshing) {
            sessionStorage.removeItem("is_refreshing");

            auth.logout();
        }

        const handleBeforeUnload = () => {
            sessionStorage.setItem("is_refreshing", true);
        };
        window.addEventListener("beforeunload", handleBeforeUnload);

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
        };
    }, []);
    return (
        <div className="app-container">
            <BrowserRouter>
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

export default App;
