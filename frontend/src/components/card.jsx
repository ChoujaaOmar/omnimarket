import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../Api";
import Spinner from "./Spinner"; // Make sure the path matches your project structure
import "./card.css";

export default function Card({ product, index }) {
    console.log("product from card: ", product)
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
      
                {/* <Spinner size="medium" /> */}

                <article
                    key={product.id}
                    className={`product-card ${isSelected ? "selected-cart" : ""} ${
                        isFullyLoaded ? "revealed" : "hidden-frame"
                    }`}
                >
                    <img
                        src={product.img || "https://via.placeholder.com/300"}
                        alt=""
                        style={{ display: "none" }}
                        onLoad={() => setIsFullyLoaded(true)}
                        onError={() => setIsFullyLoaded(true)} // Fail gracefully if path breaks
                    />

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

                    <div className="product-image-container">
                        <img
                            src={
                                product.img || "https://via.placeholder.com/300"
                            }
                            alt={product.title}
                            className="product-image"
                        />
                    </div>

                    <div className="product-info">
                        <h3 className="product-title">
                            {product.title
                                ? product.title.split(" ").slice(0, 2).join(" ")
                                : "No Title"}
                        </h3>

                        <span className="product-category">
                            {product.category}
                        </span>
                        <p className="product-price">${product.price}</p>
                    </div>

                    <button
                        onClick={() =>
                            manageCart("add", product.id, product.title)
                        }
                        className="btn btn-success"
                        disabled={isSelected}
                    >
                        {isSelected ? "Added to Cart" : "Add to Cart"}
                    </button>
                </article>
            
        </>
    );
}
