import {useState} from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterForm from "./components/RegisterForm";
import LoginForm from "./components/LoginForm";
import HomePage from "./components/HomePage";
import { useAuth } from "./context/AuthContext";
import LogoutForm from "./components/LogoutForm";
import Navbar from "./components/Navbar";
function App() {
    const auth = useAuth()
    console.log(auth.user)
    return (
        <div className="app-container">
            <BrowserRouter>
            <Navbar></Navbar>
                <Routes>
                    <Route
                        path="/"
                        element={
                            !auth.user ? (
                                <LoginForm></LoginForm>
                            ) : (
                                <HomePage></HomePage>
                            )
                        }
                    />
                    <Route path="/logout" element={ <LogoutForm />} />
                </Routes>
            </BrowserRouter>
        </div>
    );


    
}

export default App;
