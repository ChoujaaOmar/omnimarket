import { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../Api";
import Card from "./card";
import "./grid.css";

export default function Grid() {
    const [products, setProducts] = useState([]);
    const { user, cart, setCart } = useAuth();

    // Infinite Scroll States
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);

    // Sentinel element reference to watch the bottom of the page
    const observerTarget = useRef(null);
    const limit = 8; // Requesting next 10 products per scroll trigger

    // Core fetch logic
    const fetchProducts = async () => {
        if (loading || !hasMore) return;

        setLoading(true);
        try {
            // Merged your username param along with the pagination rules
            const data = await api.get(
                `/api/products?u=${user.username}&page=${page}&limit=${limit}`,
            );
            // console.log("Grid:  data", data);
            if (data.data) {
                const {
                    products: newProducts,
                    cart: c,
                    pagination,
                } = data.data;

                // Append the fresh batch of products
                setProducts((prev) => [...prev, ...newProducts]);

                // Sync user cart if available on the initial pass
                if (c && c.length > 0) {
                    setCart(c);
                }

                // Verify if there are any remaining pages left in your backend database
                if (pagination && page >= pagination.totalPages) {
                    setHasMore(false);
                } else if (newProducts.length < limit) {
                    // Failsafe fallback: if backend doesn't send pagination meta, stop if array is short
                    setHasMore(false);
                } else {
                    setPage((prevPage) => prevPage + 1);
                }
            }
        } catch (e) {
            console.error("Failed to fetch products:", e);
        } finally {
            setLoading(false);
        }
    };

    // Intersection Observer setup to detect the scroll position automatically
    useEffect(() => {
        const currentTarget = observerTarget.current;

        const observer = new IntersectionObserver(
            (entries) => {
                // If sentinel element hits the screen, fetch the next set
                if (entries[0].isIntersecting && hasMore && !loading) {
                    fetchProducts();
                }
            },
            { threshold: 0.1 }, // Fires slightly before reaching dead bottom for a fluid transition
        );

        if (currentTarget) {
            observer.observe(currentTarget);
        }

        return () => {
            if (currentTarget) {
                observer.unobserve(currentTarget);
            }
        };
    }, [page, hasMore, loading, user.username]); // Dependency array keeps listener values synced

    return (
        <>
            {/* Main Products Rendering Layout Layer */}
            <div className="grid">
                {products.map((product, index) => {
                    return (
        
                      <div className="product-card-skeleton">
                        <Card
                            product={product}
                            key={product.id}
                            index={(index + 1) * page}
                        />
                        </div>
                    );
                })}

            </div>

            {/* Infinite Scroll Dynamic Marker Boundary */}
            <div ref={observerTarget} className="infinite-scroll-sentinel">
                {loading && (
                    <div className="skeleton-loading-row">
                        {/* Generates a row of three clean skeleton load states while waiting */}
                        {Array(3)
                            .fill(0)
                            .map((_, i) => (
                                <div
                                    key={i}
                                    className="product-card-skeleton"
                                />
                            ))}
                    </div>
                )}
                {!hasMore && products.length > 0 && (
                    <p className="no-more-products-msg">
                        You've reached the end of the catalog.
                    </p>
                )}
            </div>
        </>
    );
}
