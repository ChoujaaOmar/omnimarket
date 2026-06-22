import React, { useState, useEffect } from "react";
import api from "../Api";
export default function Dashboard() {
    const [products, setProducts] = useState([]);
    const [user, setUser] = useState(null);
    const [message, setMessage] = useState("");

    // 1. Fetch the 50 products from your Express API on load
    useEffect(() => {
        async function getProducts() {
            try {
                const data = await api.get("/api/products");
                console.log(data);
                setProducts(data.products);
            } catch (e) {
                console.log(e);
            }
        }
        getProducts();
    }, []);

    // 2. Simple function to simulate a cookie-based Login

    // 3. Simulating adding a product to the MongoDB Cart
    const addToCart = (productId) => {
        fetch("http://localhost:3000/api/cart/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId }),
            credentials: "include",
        })
            .then((res) => res.json())
            .then((data) => setMessage(data.message))
            .catch(() => setMessage("Login required to add items to cart!"));
    };

    return (
        <div
            style={{
                padding: "20px",
                fontFamily: "sans-serif",
                maxWidth: "1200px",
                margin: "0 auto",
            }}
        >
            <header
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: "2px solid #ddd",
                    paddingBottom: "10px",
                }}
            >
                <h1>OmniMarket Frontend</h1>
                <div>
                    {user ? (
                        <span>
                            Welcome back, <strong>{user.name}</strong> (
                            {user.role})
                        </span>
                    ) : (
                        <button
                            style={{
                                padding: "8px 16px",
                                background: "#3498db",
                                color: "white",
                                border: "none",
                                borderRadius: "4px",
                                cursor: "pointer",
                            }}
                        >
                            Mock Login (Alice)
                        </button>
                    )}
                </div>
            </header>

            {message && (
                <p
                    style={{
                        background: "#e1f5fe",
                        padding: "10px",
                        borderRadius: "4px",
                        color: "#0288d1",
                    }}
                >
                    {message}
                </p>
            )}
            <main style={{ marginTop: "20px" }}>
                <h2>Available Inventory</h2>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fill, minmax(250px, 1fr))",
                        gap: "20px",
                    }}
                >
                    {products.length !== 0 &&
                        products.map((product) => (
                            <div
                                key={product.id}
                                style={{
                                    background: "#fff",
                                    border: "1px solid #ddd",
                                    borderRadius: "8px",
                                    padding: "15px",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "space-between",
                                }}
                            >
                                <div>
                                    <span
                                        style={{
                                            fontSize: "0.75rem",
                                            color: "#999",
                                            textTransform: "uppercase",
                                        }}
                                    >
                                        {product.category}
                                    </span>
                                    <h3 style={{ margin: "5px 0" }}>
                                        {product.title}
                                    </h3>
                                    <p
                                        style={{
                                            fontWeight: "bold",
                                            color: "#2c3e50",
                                        }}
                                    >
                                        ${product.price}
                                    </p>
                                </div>
                                <button
                                    onClick={() => addToCart(product.id)}
                                    style={{
                                        width: "100%",
                                        background: "#2ecc71",
                                        color: "white",
                                        border: "none",
                                        padding: "8px",
                                        borderRadius: "4px",
                                        cursor: "pointer",
                                        marginTop: "10px",
                                    }}
                                >
                                    Add to Cart
                                </button>
                            </div>
                        ))}
                </div>
            </main>
        </div>
    );
}
