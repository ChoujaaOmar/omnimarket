import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../Api";
import "./card.css";

export default function Card({ product, index }) {
    const { user, cart, setNotification, setCart } = useAuth();
    const isSelected = cart.includes(product.id);

    // Manage whether the entire card content is ready to be unveiled
    const [isFullyLoaded, setIsFullyLoaded] = useState(false);

    const manageCart = async (act, productId, productTitle) => {
        try {
            const { data, message } = await api.post(`/api/cart/${act}`, {
                productId,
                username: user.username,
            });
            setNotification((pre) => ({
                ...pre,
                id: productId,
                message: `${message} ${productTitle} `,
                type: "info",
                position: "top-center",
            }));
            setCart(data.cart);
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <article
                key={product.id}
                className={`vendor-dashboard-product-card ${isSelected ? "selected-cart" : ""} ${
                    isFullyLoaded ? "revealed" : "hidden-frame"
                }`}
            >
                {/* Hidden loading hook */}
                <img
                    src={
                        product.image_url
                            ? // ? `http://localhost:3000${product.image_url}`
                              "http://localhost:3000/uploads/choujaa_omar.avif"
                            : "https://via.placeholder.com/300"
                    }
                    alt={product.title || "Product Image"}
                    style={{ display: "none" }}
                    onLoad={() => setIsFullyLoaded(true)}
                    onError={() => setIsFullyLoaded(true)}
                />

                {/* Absolute Floating Remove Cross Button */}
                {isSelected && (
                    <button
                        onClick={() =>
                            manageCart("remove", product.id, product.title)
                        }
                        className="btn-card-remove"
                        title="Remove from cart"
                        aria-label="Remove from cart"
                    >
                        &times;
                    </button>
                )}

                {/* ROW 1: Image & Metadata Side-by-Side inline */}
                <div className="card-top-row">
                    <div className="product-image-wrapper">
                        {/* <img
                            src={
                                product.image_url
                                    ? `http://localhost:3000${product.image_url}`
                                    : "https://via.placeholder.com/300"
                            }
                            alt={product.title}
                            className="product-display-img"
                        /> */}
                        {product.image_url ? (
                            <img
                                // src={product.image_url}
                                src={`http://localhost:3000${product.image_url}`}
                                alt={product.title}
                                className="product-display-img"
                            />
                        ) : (
                            <div className="product-image-placeholder">
                                <span>No Img</span>
                            </div>
                        )}
                    </div>

                    <div className="product-meta-inline">
                        <span className="product-category">
                            {product.category}
                        </span>
                        <h3 className="product-title">
                            {product.title
                                ? product.title.split(" ").slice(0, 2).join(" ")
                                : "No Title"}
                        </h3>
                        {/* NEW DESCRIPTION ELEMENT */}
                        <p className="product-description">
                            {product.description !== " " ||
                                "No description provided."}
                        </p>
                    </div>
                </div>

                {/* ROW 2: Price Positioned Right Beneath the Image block */}
                <div className="card-middle-row">
                    <h3>${parseFloat(product.price).toFixed(2)}</h3>
                </div>

                {/* ROW 3: Purchase Action Strip at the bottom */}
                <div className="card-bottom-row">
                    <button
                        onClick={() =>
                            manageCart("add", product.id, product.title)
                        }
                        className={`action-btn cart-submit-btn ${isSelected ? "in-cart" : ""}`}
                        disabled={isSelected}
                    >
                        {isSelected ? "Added to Cart" : "Add to Cart"}
                    </button>
                </div>
            </article>
        </>
    );
}
