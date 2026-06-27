import React from "react";

export default function FormField({
    id,
    name,
    label,
    type = "text", // Defaults to 'text' if not specified
    value,
    onChange,
    placeholder,
    required = true,
}) {
    return (
        <div className="form-group">
           {label !== "Email" && <label htmlFor={id}>{label}</label>}
            <input
                id={id}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                required={required}
                placeholder={placeholder}
            />
        </div>
    );
}
