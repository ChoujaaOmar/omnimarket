import React, { useState } from "react";
import "./ProductForm.css";
import api from "../Api";
import { useAuth } from "../context/AuthContext";
import { useLocation } from "react-router-dom";
export default function ProductForm({ vendorId, onProductAdded }) {
    const { setProducts, setNotification, products } = useAuth();
    const [loading, setLoading] = useState(false);
    const location = useLocation();
    const passedProduct = location.state?.product;
    const initialFormData = passedProduct ?? {
        title: "",
        price: "",
        category: "",
        amount_available: "",
    };
    const [formData, setFormData] = useState(initialFormData);
    const handleUpdate = async (e, product) => {
        e.preventDefault();

        setLoading(true);
        try {
            const { message, data } = await api.post(
                "/api/vendor/updateProduct",
                { product },
            );

            console.log("Product updated successfully:", message, data);
            setProducts(
                products.map((p) =>
                    p.id === product.id ? { ...p, ...product } : p,
                ),
            );
            setNotification({
                type: "success",
                message: message || "Product updated successfully!",
                position: "top-center",
            });
        } catch (error) {
            console.error("Error updating product:", error);
            setNotification({
                type: "error",
                message: error.message || "Failed to update product.",
            });
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        // Basic validation matching database non-negative constraint
        if (Number(formData.amount_available) < 0) {
            setNotification({
                type: "error",
                message: "Available stock cannot be negative!",
            });
            setLoading(false);
            return;
        }

        try {
            const { message, data } = await api.post("/api/vendor/addProduct", {
                ...formData,
                price: parseFloat(formData.price),
                amount_available: parseInt(formData.amount_available, 10),
                vendor_id: vendorId,
            });
            // Reset form fields on success
            setFormData({
                title: "",
                price: "",
                category: "",
                amount_available: "",
            });
            console.log("Product added successfully:", message, data);
            // Callback to refresh the parent products list array automatically
            if (onProductAdded) onProductAdded(data.product);
            setProducts([...products, data.product]);
            setNotification({
                type: "success",
                message: message || "Product added successfully!",
            });
        } catch (err) {
            setNotification({
                type: "error",
                message: err.message || "Failed to list product. Try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-card-container">
            <h2 className="form-title">List New Product</h2>

            <form className="vendor-product-form">
                <div className="input-group">
                    <label htmlFor="title">Product Title</label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        maxLength="150"
                        required
                        placeholder="e.g. Mechanical Keyboard (Blue Switches)"
                        value={formData.title}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-row-split">
                    <div className="input-group">
                        <label htmlFor="price">Price ($)</label>
                        <input
                            type="number"
                            id="price"
                            name="price"
                            step="0.01"
                            min="0"
                            required
                            placeholder="89.99"
                            value={formData.price}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="amount_available">Initial Stock</label>
                        <input
                            type="number"
                            id="amount_available"
                            name="amount_available"
                            min="0"
                            required
                            placeholder="10"
                            value={formData.amount_available}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="input-group">
                    <label htmlFor="category">Category</label>
                    <input
                        type="text"
                        id="category"
                        name="category"
                        maxLength="50"
                        required
                        placeholder="e.g. Electronics"
                        value={formData.category}
                        onChange={handleChange}
                    />
                </div>

                {passedProduct ? (
                    <button
                        onClick={(e) => handleUpdate(e, formData)}
                        type="submit"
                        disabled={loading}
                        className="submit-product-btn"
                    >
                        {loading
                            ? "Updating Product..."
                            : "Update Product Listing"}
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        type="submit"
                        disabled={loading}
                        className="submit-product-btn"
                    >
                        {loading
                            ? "Adding Product..."
                            : "Publish Product Listing"}
                    </button>
                )}
            </form>
        </div>
    );
}
