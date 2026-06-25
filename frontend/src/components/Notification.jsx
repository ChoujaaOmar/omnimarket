import React, { useEffect, useState } from "react";
import "./Notification.css";
import { createPortal } from "react-dom";
import { useAuth } from "../context/AuthContext";
/**
 * @param {string} message - The text content to display.
 * @param {string} type - 'success' | 'error' | 'info'
 * @param {string} position - 'top-center' | 'top-right' | 'top-left' | 'bottom-center'
 * @param {number} duration - Time in milliseconds before disappearing (default 3000ms)
 * @param {function} onClose - Callback handler to clear state from parent layout
 */
export default function Notification() {
    const [isLeaving, setIsLeaving] = useState(false);
    const auth = useAuth();
    console.log(auth.notifaction);    
    const {
        id = "",
        message = "",
        type = "info",
        position = "bottom-center",
        duration = 3500,
    } = auth.notifaction;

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
    }, [id, message, duration, onClose]); // 👈 Change dependency from 'message' to 'id'

    if (!message) return null;
    const component = (auth.user || auth.notifaction.type === "error") && (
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
    return createPortal(component, document.querySelector(".app-container"));
}
