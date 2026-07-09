import React, { useState } from "react";
import "./ProductForm.css";
import api from "../Api";
import { useAuth } from "../context/AuthContext";
import { useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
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
        id: "",
        description: "",
    };
    const initialFilename = passedProduct?.image_url ?? null;

    const [formData, setFormData] = useState(initialFormData);
    // 1. Add a separate piece of state to hold the selected image file
    const [imageFile, setImageFile] = useState(initialFilename);
    const navigate = useNavigate();
    const handleUpdate = async (e, product) => {
        e.preventDefault();
        setLoading(true);

        try {
            // If you intend to update images as well, use FormData here too
            // Inside ProductForm.jsx -> handleSubmit / handleUpdate:

            const dataToSend = new FormData();
            // 1. Append text fields FIRST
            dataToSend.append("title", formData.title);
            dataToSend.append("description", formData.description);
            dataToSend.append("id", formData.id);
            dataToSend.append("price", parseFloat(formData.price));
            dataToSend.append("category", formData.category);
            dataToSend.append(
                "amount_available",
                parseInt(formData.amount_available, 10),
            );
            dataToSend.append("vendor_id", vendorId);

            // 2. Append the file LAST
            if (imageFile) {
                dataToSend.append("image", imageFile);
            }

            const { message, data } = await api.post(
                "/api/vendor/updateProduct",
                dataToSend,
            );
            if (data?.product) {
                console.log(
                    "Product updated successfully:",
                    message,
                    data.product,
                );
                setProducts(
                    products.map((p) => {
                        return p.id === data.product.id
                            ? {
                                  ...p,
                                  ...data.product,
                              }
                            : p;
                    }),
                );

                setNotification({
                    type: "success",
                    message: message || "Product updated successfully!",
                    position: "top-center",
                });
                navigate("/vendor/dashboard");
            } else {
                throw new Error(message);
            }
        } catch (error) {
            console.error("Error updating product:", error);
            setNotification({
                type: "error",
                message: error.message || "Failed to update product.",
                key: Date.now(),
            });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // 2. Handle file selection changes
    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            console.log("file name : ", e.target.files);
            setImageFile(e.target.files[0]);
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (Number(formData.amount_available) < 0) {
            setNotification({
                type: "error",
                message: "Available stock cannot be negative!",
            });
            setLoading(false);
            return;
        }

        try {
            // 3. Construct FormData object instead of a basic JSON object
            // Inside ProductForm.jsx -> handleSubmit / handleUpdate:

            const dataToSend = new FormData();
            // 1. Append text fields FIRST
            dataToSend.append("title", formData.title);
            dataToSend.append("description", formData.description);
            dataToSend.append("price", parseFloat(formData.price));
            dataToSend.append("category", formData.category);
            dataToSend.append(
                "amount_available",
                parseInt(formData.amount_available, 10),
            );
            dataToSend.append("vendor_id", vendorId);

            // 2. Append the file LAST
            if (imageFile) {
                dataToSend.append("image", imageFile);
            }

            // 4. Pass the dataToSend object directly into your axios/fetch instance
            const { message, data } = await api.post(
                "/api/vendor/addProduct",
                dataToSend,
            );

            // Reset form fields and file input on success
            setFormData({
                title: "",
                price: "",
                category: "",
                amount_available: "",
            });
            setImageFile(null);
            // Clear file element text
            document.getElementById("image").value = "";

            console.log("Product added successfully:", message, data);

            if (onProductAdded) onProductAdded(data.product);
            setProducts([...products, data.product]);
            setNotification({
                type: "success",
                message: message || "Product added successfully!",
            });
            navigate("/vendor/dashboard");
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
            <h2 className="form-title">
                {passedProduct ? "Edit Product" : "List New Product"}
            </h2>

            <form
                className="vendor-product-form"
                onSubmit={
                    passedProduct
                        ? (e) => handleUpdate(e, formData)
                        : handleSubmit
                }
            >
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
                <div className="input-group">
                    <label htmlFor="description">Product Description</label>
                    <input
                        type="text"
                        id="description"
                        name="description"
                        maxLength="300"
                        placeholder="Add a description if you want."
                        value={formData.description}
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

                {/* 5. Added Image Upload Field input */}
                <div className="input-group">
                    <label htmlFor="image">Product Image</label>
                    <input
                        type="file"
                        id="image"
                        name="image"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="submit-product-btn"
                >
                    {loading
                        ? passedProduct
                            ? "Updating..."
                            : "Adding..."
                        : passedProduct
                          ? "Update Product Listing"
                          : "Publish Product Listing"}
                </button>
            </form>
        </div>
    );
}
