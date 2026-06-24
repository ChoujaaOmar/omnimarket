import React, { createContext, useState, useContext, useEffect } from "react";
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notifaction, setNotifaction] = useState({
        id: null,
        message: "",
        type: "info",
    });
    const [cart, setCart] = useState([]);

    useEffect(() => {
        // 🔄 Read from sessionStorage instead of localStorage on mount
        const storedUser = sessionStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = (userData) => {
        setUser(userData);
        // 💾 Save to sessionStorage so it binds tightly to this specific tab lifecycle
        sessionStorage.setItem("user", JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        // 🧼 Wipe out the specific session key
        sessionStorage.removeItem("user");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                loading,
                notifaction,
                setNotifaction,
                cart,
                setCart,
            }}
        >
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
