import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom"; // Assumes you are using react-router-dom for navigation
import "./profile.css";
import { useEffect } from "react";
import api from "../Api";
export default function Profile() {
    const { user, cart, setCart, setProducts, products } = useAuth();
    // Guard state in case user isn't logged in yet
    if (!user) {
        return (
            <div className="profile-container">
                <p className="no-profile-msg">
                    Please log in to view your profile data.
                </p>
            </div>
        );
    }
    useEffect(() => {
       
 async function getCarts() {
        const { data } = await api.get(`/api/cart`);
        setCart(data.cart);
        setProducts(data.products);
    }
        getCarts();
    }, []);
    return (
        <div className="profile-container">
            <div className="profile-card-header">
                {/* Generates a clean avatar circle using the first letter of their username */}
                <div className="profile-avatar">
                    {user.username
                        ? user.username.charAt(0).toUpperCase()
                        : "U"}
                </div>
                <h2 className="profile-username">@{user.username}</h2>
                <span className={`profile-badge ${user.role || "user"}`}>
                    {user.role || "Customer"}
                </span>
            </div>

            <hr className="profile-divider" />

            <div className="profile-details-section">
                <div className="detail-row">
                    <span className="detail-label">Email Address</span>
                    <span className="detail-value">
                        {user.email || "Not Provided"}
                    </span>
                </div>

                <div className="detail-row">
                    <span className="detail-label">Account Status</span>
                    <span className="detail-value status-active">Active</span>
                </div>
            </div>

            <div className="profile-stats-card">
                <div className="stats-info">
                    <h3>Shopping Cart Details</h3>
                    <p>You have compiled items ready for purchase.</p>
                </div>
                <div className="stats-count-badge">
                    {products ? products.length : 0}
                </div>
            </div>

            <Link to="/cart" className="profile-action-link">
                Review Active Cart Items &rarr;
            </Link>
        </div>
    );
}
