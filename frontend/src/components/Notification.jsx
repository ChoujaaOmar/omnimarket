import React, { useEffect, useState } from "react";
import "./Notification.css";

/**
 * @param {string} message - The text content to display.
 * @param {string} type - 'success' | 'error' | 'info'
 * @param {string} position - 'top-center' | 'top-right' | 'top-left' | 'bottom-center'
 * @param {number} duration - Time in milliseconds before disappearing (default 3000ms)
 * @param {function} onClose - Callback handler to clear state from parent layout
 */
export default function Notification({
    message,
    type = "info",
    position = "bottom-center",
    duration = 3000,
    onClose,
    id, // 👈 Add the unique ID prop here
}) {
    const [isLeaving, setIsLeaving] = useState(false);

    useEffect(() => {
        if (!message) return;

        setIsLeaving(false); // 👈 CRITICAL: Reset the animation state when a new ID comes in!

        const exitTimer = setTimeout(() => {
            setIsLeaving(true);
        }, duration - 300);

        const closeTimer = setTimeout(() => {
            if (onClose) onClose();
        }, duration);

        return () => {
            clearTimeout(exitTimer);
            clearTimeout(closeTimer);
        };
    }, [id, duration, onClose]); // 👈 Change dependency from 'message' to 'id'

    if (!message) return null;

    return (
        <div
            className={`toast-wrapper ${position} ${isLeaving ? "exit" : "enter"}`}
        >
            <div className={`toast-body type-${type}`}>
                <div className="toast-status-indicator"></div>
                <p className="toast-message">{message}</p>
                <button
                    className="toast-close-btn"
                    onClick={() => setIsLeaving(true)}
                >
                    &times;
                </button>
            </div>
        </div>
    );
}
