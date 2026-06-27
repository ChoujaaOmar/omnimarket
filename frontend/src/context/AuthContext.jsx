import React, { createContext, useState, useContext, useEffect } from "react";
const AuthContext = createContext(null);
import api from "../Api";
export const AuthProvider = ({ children }) => {
    const [user, setuser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState({
        id: "",
        message: "",
        type: "info",
        position: "bottom-center",
        duration: 3500,
    });
    const [cart, setcart] = useState([]);
    const [products, setproducts] = useState([]);
    function getStorage() {
        const u = sessionStorage.getItem("user");
        const c = sessionStorage.getItem("cart");
        const p = sessionStorage.getItem("products");
        if (u) {
            setuser(JSON.parse(u));
            setcart(JSON.parse(c));
            setproducts(JSON.parse(p));
        }
        setLoading(false);
    }
    const setProducts = (p) => {
        setproducts(p);
        sessionStorage.setItem("products", JSON.stringify(p));
    };
    const setCart = (c) => {
        setcart(c);
        sessionStorage.setItem("cart", JSON.stringify(c));
    };
    const setUser = (u) => {
        setuser(u);
        sessionStorage.setItem("user", JSON.stringify(u));
    };
    useEffect(() => {
        getStorage();
    }, []);

    // 🔌 SILENT WEBSOCKET HANDLER
    useEffect(() => {
        if (!user?.username) return;
        const ws = new WebSocket("ws://localhost:3000");
        ws.onopen = () => {
            ws.send(
                JSON.stringify({
                    type: "IDENTIFY",
                    username: user?.username || null,
                    role: user?.role || null,
                }),
            );
        };
        return () => {
            ws.close();
        };
    }, [user]);

    const login = (userData, c, p = []) => {
        sessionStorage.setItem("user", JSON.stringify(userData));
        sessionStorage.setItem("cart", JSON.stringify(c));
        sessionStorage.setItem("products", JSON.stringify(p));
        getStorage()
    };
    async function getCarts() {
        const { data } = await api.get(`/api/cart`);
        setcart(data.cart);
        setproducts(data.products);
    }

    const logout = () => {
        setuser(null);
        setcart([]);
        setproducts([]);
        // 🧼 Wipe out the specific session key
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("cart");
        sessionStorage.removeItem("products");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                loading,
                notification,
                setNotification,
                cart,
                setCart,
                products,
                setProducts,
                getCarts,
                getStorage
            }}
        >
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
