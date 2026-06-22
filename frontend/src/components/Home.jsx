import React, { useState, useEffect } from "react";
import api from "../Api";
import "./Home.css"; // Imported the updated home stylesheet

export default function Home() {
    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState("");

    // Fetch products from your API on load
    useEffect(() => {
        async function getProducts() {
            try {
                const data = await api.get("/api/products");
                setProducts(data.products || []);
            } catch (e) {
                console.error("Failed to fetch products:", e);
            }
        }
        getProducts();
    }, []);

    // Add a product to the Cart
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
        <div className="home-container">
            <header className="home-header">
                <h1 className="brand-title">OmniMarket</h1>
                <button className="btn btn-primary">Mock Login (Alice)</button>
            </header>

            {message && <div className="alert-message">{message}</div>}

            <main className="home-main">
                <h2 className="section-title">Available Inventory</h2>
                <div className="products-grid">
                    {products.map((product) => (
                        <article key={product.id} className="product-card">
                            <div className="product-info">
                                <span className="product-category">
                                    {product.category}
                                </span>
                                <h3 className="product-title">
                                    {product.title}
                                </h3>
                                <p className="product-price">
                                    ${product.price}
                                </p>
                            </div>
                            <button
                                onClick={() => addToCart(product.id)}
                                className="btn btn-success"
                            >
                                Add to Cart
                            </button>
                        </article>
                    ))}
                </div>
            </main>
        </div>
    );
}
