import "./vendorProductCard.css";
import { useAuth } from "../context/AuthContext";
import api from "../Api";
import { useNavigate } from "react-router-dom";
export default function VendorProductCard({ product }) {
    const { products, setProducts, setNotification } = useAuth();
    const navigate = useNavigate();
    const handleDelete = async (productId) => {
        try {
            const { message, data } = await api.post(
                "/api/vendor/deleteProduct",
                { id: productId },
            );

            console.log("Product deleted successfully:", message, data);
            setProducts(products.filter((p) => p.id !== productId));
            setNotification({
                type: "success",
                message: message || "Product deleted successfully!",
            });
        } catch (error) {
            console.error("Error deleting product:", error);
        }
    };
    const handleUpdate = async (product) => {
        navigate("/vendor/form", { state: { product } });
    };

    return (
        <div key={product.id} className="vendor-dashboard-product-card">
            {/* ROW 1: Image and Metadata Inline */}
            <div className="card-top-row">
                <div className="product-image-wrapper">
                    {/* {console.log("from the product shit ", product)} */}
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
                    <span className="product-category">{product.category}</span>
                    <h3 className="product-title">{product.title}</h3>
                    <span className="product-sku">ID: {product.id}</span>
                </div>
            </div>

            {/* ROW 2: Price positioned directly below the image alignment footprint */}
            <div className="card-middle-row">
                <div className="product-price-tag">
                    ${parseFloat(product.price).toFixed(2)}
                </div>
            </div>

            {/* ROW 3: Action Buttons at the very bottom side-by-side */}
            <div className="card-bottom-row">
                <button
                    className="action-btn adjust-btn"
                    onClick={() => handleUpdate(product)}
                >
                    Adjust Stock
                </button>
                <button
                    className="action-btn delete-btn"
                    onClick={() => handleDelete(product.id)}
                >
                    Delete
                </button>
            </div>
        </div>
    );
}
