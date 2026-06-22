import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterForm from "./components/RegisterForm";
import LoginForm from "./components/LoginForm";
import HomePage from "./components/HomePage";
import { useAuth } from "./context/AuthContext";
import LogoutForm from "./components/LogoutForm";
import Navbar from "./components/Navbar";
function App() {
    const auth = useAuth();
    console.log(auth.user);
    useEffect(() => {
        return () => {
            auth.logout();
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
                    <Route path="/register" element = {<RegisterForm/>}></Route>
                </Routes>
            </BrowserRouter>
        </div>
    );
}

export default App;
