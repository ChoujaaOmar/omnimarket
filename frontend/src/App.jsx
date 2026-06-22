import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterForm from "./components/RegisterForm";
import LoginForm from "./components/LoginForm";
import HomePage from "./components/HomePage";
import { useAuth } from "./context/AuthContext";
import LogoutForm from "./components/LogoutForm";
import Navbar from "./components/Navbar";
import Dashboard from "./components/DashBoard";
function App() {
    const auth = useAuth();
    console.log(auth.user);
    // useEffect(() => {
    //     return () => {
    //         auth.logout();
    //     };
    // }, []);
    useEffect(() => {
        // 1. Check if this boot-up is a result of a refresh
        const wasRefreshing = sessionStorage.getItem("is_refreshing");

        if (wasRefreshing) {
            console.log("🔄 User refreshed the page!");
            // Clean up the flag immediately so next time is fresh
        } else {
            console.log(
                "🆕 User opened the app fresh (or closed the tab previously)!",
            );
            sessionStorage.removeItem("is_refreshing");
            // sessionStorage.setItem("is_refreshing", false);
               auth.logout();

        }

        // 2. Set up the event listener for when they attempt to leave/refresh
        const handleBeforeUnload = () => {
            // We assume it's a refresh. If they close the tab instead,
            // sessionStorage dies anyway, so this flag disappears.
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
                    <Route path="/" element={<HomePage></HomePage>} />
                    <Route path="/logout" element={<LogoutForm />} />
                    <Route path="/login" element={<LoginForm />} />
                    <Route path="/register" element={<RegisterForm />}></Route>
                    <Route
                        path="/dashboard"
                        element={<Dashboard></Dashboard>}
                    ></Route>
                </Routes>
            </BrowserRouter>
        </div>
    );
}

export default App;
