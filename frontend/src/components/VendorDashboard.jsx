import React from "react";
import "./vendorDashboard.css";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";
export default function VendorDashboard() {
    const { user, products, getStorage } = useAuth();
    // useEffect(() => {
    //     getStorage();
    // }, []);
    return (
        <>
            {user && (
                <div className="vendor-dashboard-container">
                    <header className="vendor-dashboard-header">
                        <h1 className="brand-title">Vendor Central</h1>
                        <div className="vendor-badge">
                            <span className="badge-dot"></span>
                            {user.role} Dashboard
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
                                        <div
                                            key={product.id}
                                            className="product-card"
                                        >
                                            <div className="product-meta">
                                                <span className="product-category">
                                                    {product.category}
                                                </span>
                                                <h3 className="product-title">
                                                    {product.title}
                                                </h3>
                                                <span className="product-sku">
                                                    ID: {product.id}
                                                </span>
                                            </div>
                                            <div className="product-price-tag">
                                                $
                                                {parseFloat(
                                                    product.price,
                                                ).toFixed(2)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </main>
                </div>
            )}
        </>
    );
}
