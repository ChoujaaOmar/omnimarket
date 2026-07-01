import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import { useAuth } from "./context/AuthContext";
import LogoutForm from "./components/Logoutbtn";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import Notification from "./components/Notification";
import Form from "./components/form";
import Profile from "./components/Profile";
import "./app.css";
import Cart from "./components/Cart";
import VendorDashBoard from "./components/VendorDashboard";
import ProductForm from "./components/ProductForm";
export default function App() {
    const { user } = useAuth();

    return (
        <div className="app-container">
            <BrowserRouter>
                <Notification></Notification>
                <Navbar></Navbar>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route
                        path="/vendor/dashboard"
                        element={<VendorDashBoard />}
                    />
                    <Route
                        path="/vendor/form"
                        element={<ProductForm vendorId={user?.id} />}
                    />
                    <Route path="/login" element={<Form type="login" />} />
                    <Route
                        path="/register"
                        element={<Form type="register" />}
                    ></Route>
                    <Route
                        path="/dashboard"
                        element={user ? <Dashboard /> : ""}
                    ></Route>
                    <Route
                        path="/profile"
                        element={user ? <Profile /> : ""}
                    ></Route>
                    <Route path="/cart" element={user ? <Cart /> : ""}></Route>
                </Routes>
            </BrowserRouter>
        </div>
    );
}
