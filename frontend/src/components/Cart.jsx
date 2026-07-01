import { useAuth } from "../context/AuthContext";
import api from "../Api";
import { Link } from "react-router-dom";
import "./cart.css";
import { all } from "axios";
import { useEffect } from "react";

export default function Cart() {
    const { user, setCart, setNotification, products, cart,setProducts } = useAuth();
    console.log(products);
    const totalPrice = products.reduce(
        (acc, item) => acc + parseFloat(item.price || 0),
        0,
    );

    const handleRemove = async (productId, productTitle) => {
        try {
            const { data, message } = await api.post(`/api/cart/remove`, {
                productId,
                username: user.username,
            });

            setNotification((prev) => ({
                ...prev,
                id: productId,
                message: `${message || "Removed"} ${productTitle}`,
                type: "info",
                position: "top-center",
            }));
            const p = products.filter((product) =>
                data.cart.includes(product.id),
            );
            setCart(p);
        } catch (e) {
            console.error("Failed to remove item from cart:", e);
        }
    };

    async function handlePurchase(e) {
        try {
            const { data, message } = await api.post(`/api/purchase?id=${e}&u=${user.username}`);

            if (data?.cart) {
                setCart(data.cart);
                setNotification((prev) => ({
                    ...prev,
                    id: e,
                    message: `${message}`,
                    type: "success",
                    position: "top-center",
                }));
            } else {
                throw new Error(message);
            }
        } catch (err) {
            setNotification((prev) => ({
                ...prev,
                id: e,
                message: `${err.message}`,
                type: "error",
                position: "top-center",
            }));
        }
    }
    useEffect(() => {
        async function getCarts() {
            const { data } = await api.get(`/api/cart`);
            setCart(data.cart);
            setProducts(data.products);
        }
        getCarts();
    }, [cart]);
    return (
        <div className="cart-page-container">
            <div className="cart-header">
                <h2>Your Shopping Cart</h2>
                <span className="cart-count-pill">{products.length} items</span>
            </div>

            {products.length === 0 ? (
                // Empty Cart UI View
                <div className="empty-cart-state">
                    <div className="empty-cart-icon">🛒</div>
                    <p>Your shopping cart is currently empty.</p>
                    <Link to="/" className="continue-shopping-btn">
                        &larr; Go Back To Shop
                    </Link>
                </div>
            ) : (
                // Active Checkout Layout Breakdown
                <div className="cart-layout">
                    {/* Left Column: Product Rows */}
                    <div className="cart-items-list">
                        {products.map((item) => (
                            <div key={item.id} className="cart-item-row">
                                <div className="cart-item-img-frame">
                                    {item.image_url ? (
                                        <img
                                            // src={product.image_url}
                                            src={`http://localhost:3000${item.image_url}`}
                                            alt={item.title}
                                            className="product-display-img"
                                        />
                                    ) : (
                                        <div className="product-image-placeholder">
                                            <span>No Img</span>
                                        </div>
                                    )}
                                </div>

                                <div className="cart-item-details">
                                    <span className="cart-item-category">
                                        {item.category}
                                    </span>
                                    <h4 className="cart-item-title">
                                        {item.title}
                                    </h4>
                                    <p className="cart-item-price">
                                        ${item.price}
                                    </p>
                                </div>

                                <button
                                    className="cart-item-purchase-btn"
                                    onClick={() => handlePurchase(item.id)}
                                    aria-label="Remove item"
                                >
                                    Purchase
                                </button>
                                <button
                                    className="cart-item-remove-btn"
                                    onClick={() =>
                                        handleRemove(item.id, item.title)
                                    }
                                    aria-label="Remove item"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Right Column: Order Pricing Summary Panel */}
                    <div className="cart-summary-panel">
                        <h3>Order Summary</h3>

                        <div className="summary-row">
                            <span>Subtotal</span>
                            <span>${totalPrice.toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Shipping</span>
                            <span className="free-shipping-tag">FREE</span>
                        </div>

                        <hr className="summary-divider" />

                        <div className="summary-row total">
                            <span>Estimated Total</span>
                            <span className="final-total-price">
                                ${totalPrice.toFixed(2)}
                            </span>
                        </div>

                        <button
                            className="checkout-action-btn"
                            onClick={() => handlePurchase("all")}
                        >
                            Proceed to Checkout
                        </button>

                        <Link to="/" className="back-to-shop-link">
                            &larr; Continue Shopping
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
