import { useState } from "react";
import "./roleSelector.css";

export default function RoleSelector({ onChange, initialRole= "buyer" }) {
    const [selectedRole, setSelectedRole] = useState(initialRole);
    const handleSelect = (role) => {
        setSelectedRole(role);
        if (onChange) {
            onChange(role);
        }
    };

    return (
        <div className="role-selector-container">
            <label className="role-selector-label">Choose Account Type</label>

            <div className="role-cards-grid">
                {/* Buyer Card */}
                <div
                    className={`role-card ${selectedRole === "buyer" ? "active" : ""}`}
                    onClick={() => handleSelect("buyer")}
                >
                    <div className="role-icon">🛒</div>
                    <div className="role-meta">
                        <h3 className="role-title">Buyer</h3>
                    </div>
                </div>

                {/* Vendor Card */}
                <div
                    className={`role-card ${selectedRole === "vendor" ? "active" : ""}`}
                    onClick={() => handleSelect("vendor")}
                >
                    <div className="role-icon">🏬</div>
                    <div className="role-meta">
                        <h3 className="role-title">Vendor</h3>
                    </div>
                </div>
            </div>

            <input type="hidden" name="role" value={selectedRole} required />
        </div>
    );
}
