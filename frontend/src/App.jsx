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

export default function App() {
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
                {(auth.user || auth.notifaction.type === "error") && (
                    <Notification
                        id={auth.notifaction.id}
                        message={auth.notifaction.message}
                        type={auth.notifaction.type}
                        position={
                            auth.notifaction.position || "top-left"
                        } /* Change to 'top-right', etc. to reposition */
                        duration={3500}
                        onClose={() =>
                            setnotifaction({
                                id: null,
                                message: "",
                                type: "info",
                            })
                        }
                    />
                )}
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
