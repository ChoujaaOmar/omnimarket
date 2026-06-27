import React, { createContext, useState, useContext, useEffect } from "react";
const AuthContext = createContext(null);
import api from "../Api";
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState({
        id: "",
        message: "",
        type: "info",
        position: "bottom-center",
        duration: 3500,
    });
    const [cart, setcart] = useState([]);
    const [products, setProducts] = useState([]);

    useEffect(() => {
        const storedUser = sessionStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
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

    const login = (userData, c) => {
        setUser(userData);
        setcart(c);
        sessionStorage.setItem("user", JSON.stringify(userData));
        sessionStorage.setItem("cart", JSON.stringify(c));
    };
    const setCart = (c) => {
        setcart(c);
        sessionStorage.setItem("cart", JSON.stringify(c));
    };
    async function getCarts() {
        const { data } = await api.get(`/api/cart`);
        setCart(data.cart);
        setProducts(data.products);
    }

    const logout = () => {
        setUser(null);
        setCart([]);
        // 🧼 Wipe out the specific session key
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("cart");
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
                getCarts
            }}
        >
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
