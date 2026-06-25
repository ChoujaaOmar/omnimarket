import React, { useState, useEffect } from "react";
import api from "../Api";
import "./Home.css"; // Imported the updated home stylesheet
import { useAuth } from "../context/AuthContext";
export default function Home() {
    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState("");
    const { setNotifaction ,user, cart, setCart} = useAuth();
    // Fetch products from your API on load
    useEffect(() => {
        async function getProducts() {
            try {
                const { data } = await api.get(`/api/products?u=${user.username}`);
                const {products, cart: c}= data
                setProducts([...products] || []);
                if (c) {
                    setCart([...c]);
                }
            } catch (e) {
                console.error("Failed to fetch products:", e);
            }
        }
        getProducts();
    }, []);

    // Add a product to the Cart
    const manageCart = async (act,productId, productTitle) => {
        try {
            const { data, message } = await api.post(`/api/cart/${act}`, {
                productId,username: user.username
            });
             auth.setNotifaction((pre) => {
                 return {
                     ...pre,
                     id: productId,
                     message: `${message} ${productTitle} `,
                     type: "info",
                     position: "top-center",
                 };
             });
            setCart([...data.cart]);
        } catch (e) {
            console.log(e);
        }
    };
 
    return (
        <>
            {user && (
                <div className="home-container">
                    <header className="home-header">
                        <h1 className="brand-title">OmniMarket</h1>
                        <button className="btn btn-primary">
                            Mock Login (Alice)
                        </button>
                    </header>

                    {message && <div className="alert-message">{message}</div>}

                    <main className="home-main">
                        <h2 className="section-title">Available Inventory</h2>
                        <div className="products-grid">
                            {products.map((product) => (
                                <article
                                    key={product.id}
                                    className={`product-card ${cart.includes(product.id) ? "selected-cart" : ""}`}
                                >
                                    {/* Only display the close/remove button if the item is inside the cart */}
                                    {cart.includes(product.id) && (
                                        <button
                                            onClick={() =>
                                                manageCart(
                                                    "remove",
                                                    product.id,
                                                    product.title,
                                                )
                                            }
                                            className="btn-card-remove"
                                            title="Remove from cart"
                                            aria-label="Remove from cart"
                                        >
                                            &times;{" "}
                                            {/* This renders a clean '×' text symbol */}
                                        </button>
                                    )}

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
                                        onClick={() =>
                                            manageCart(
                                                "add",
                                                product.id,
                                                product.title,
                                            )
                                        }
                                        className="btn btn-success"
                                        disabled={cart.includes(product.id)} // Handy if you want to disable it once added
                                    >
                                        {cart.includes(product.id)
                                            ? "Added to Cart"
                                            : "Add to Cart"}
                                    </button>
                                </article>
                            ))}
                        </div>
                    </main>
                </div>
            )}
        </>
    );
}
