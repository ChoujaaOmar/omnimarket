import React from "react";
import "./vendorDashboard.css";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";
import VendorProductCard from "./VendorProductCard";
import { useNavigate } from "react-router-dom";
export default function VendorDashboard() {
    const { user, products, getStorage } = useAuth();
    const navigate = useNavigate();

    function getFrom() {
        navigate("/vendor/form");
    }
    

    return (
        <>
            {user && (
                <div className="vendor-dashboard-container">
                    <header className="vendor-dashboard-header">
                        <h1 className="brand-title">Vendor Central</h1>
                        <div className="vendor-badge" onClick={getFrom}>
                            <span className="badge-dot"></span>
                            add Products
                        </div>
                    </header>

                    <main className="vendor-dashboard-layout">
                        {/* 2. Left Side: Vendor Profile Card */}
                        <section className="vendor-profile-side">
                            <div className="profile-card">
                                <div className="profile-avatar">
                                    {user.username.charAt(0).toUpperCase()}
                                </div>
                                <h2 className="profile-name">
                                    {user.username}
                                </h2>
                                <p className="profile-id">ID: #{user.id}</p>

                                <div className="profile-meta-row">
                                    <span className="meta-label">Email</span>
                                    <span
                                        className="meta-value"
                                        title={user.email}
                                    >
                                        {user.email}
                                    </span>
                                </div>
                            </div>
                        </section>

                        {/* 3. Right Side: Core Inventory System */}
                        <section className="vendor-products-main">
                            <h2 className="section-title">
                                Active Products ({products.length})
                            </h2>

                            {products.length === 0 ? (
                                <div className="empty-inventory">
                                    <p>No items uploaded yet. Start selling!</p>
                                </div>
                            ) : (
                                <div className="products-grid-mesh">
                                    {products.map((product) => (
                                        <VendorProductCard
                                            key={product.id}
                                            product={product}
                                        />
                                    ))}
                                    <button
                                        className="vendor-dashboard-product-card addProduct-btn"
                                        onClick={getFrom}
                                    >
                                        <span className="addProduct-icon">
                                            +
                                        </span>
                                    </button>
                                </div>
                            )}
                        </section>
                    </main>
                </div>
            )}
        </>
    );
}
