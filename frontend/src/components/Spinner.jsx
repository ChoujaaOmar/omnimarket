import "./spinner.css";

export default function Spinner({ size = "medium" }) {
    return (
        <div className="spinner-container" role="status" aria-label="Loading">
            <div className={`loading-spinner ${size}`}></div>
        </div>
    );
}
