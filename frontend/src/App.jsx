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

    // useEffect(() => {
    //     const wasRefreshing = sessionStorage.getItem("is_refreshing");

    //     const handleBeforeUnload = () => {
    //         sessionStorage.setItem("is_refreshing", true);
    //     };
    //     if (!wasRefreshing) {
    //         sessionStorage.removeItem("is_refreshing");
    //         auth.logout();
    //     }

    //     window.addEventListener("beforeunload", handleBeforeUnload);
    //     const handleVisibilityChange = () => {
    //         if (document.visibilityState === "hidden" && auth?.user?.username) {
    //             // 🔥 Fire your exact request, but pass 'keepalive: true' in the config object
    //             api.post(
    //                 "/api/logout",
    //                 {
    //                     username: auth.user.username,
    //                 },
    //                 {
    //                     keepalive: true, // 👈 This tells Axios's network adapter to let the browser finish the request after the tab closes
    //                 },
    //             ).catch((e) => console.log("Tab closed logout:", e));
    //         }
    //     };

    //     document.addEventListener("visibilitychange", handleVisibilityChange);
    //     return () => {
    //         window.removeEventListener("beforeunload", handleBeforeUnload);
    //         document.removeEventListener(
    //             "visibilitychange",
    //             handleVisibilityChange,
    //         );
    //     };
    // }, [auth?.user]);
    useEffect(() => {
        // 1. Check if we just came back from a refresh on mount

        // Reset the flag to "false" immediately on mount so it's ready to catch a close event
        sessionStorage.setItem("is_refreshing", "false");

        // 2. This fires the moment a refresh or close is initiated
        const handleBeforeUnload = () => {
            sessionStorage.setItem("is_refreshing", "true");
        };

        // 3. This fires when the tab actually goes into the background/closes
        const handleVisibilityChange = async () => {
            // If the tab is hiding, check if it's because of a refresh
            const isRefreshing =
                sessionStorage.getItem("is_refreshing") === "true";

            // If it is NOT refreshing and the page is hidden, they are closing the tab!
            if (
                document.visibilityState === "hidden" &&
                !isRefreshing &&
                auth?.user?.username
            ) {
                
                await api.post(
                    "/api/logout",
                    { username: auth.user.username },
                    { keepalive: true },
                ).catch((e) => console.log("Tab close logout failed:", e));
                auth.logout();
                console.log("ath user, logout: ", auth.user)
            }
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            );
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
