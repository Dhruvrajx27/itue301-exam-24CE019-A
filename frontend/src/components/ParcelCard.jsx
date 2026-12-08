const statusColors = {
    "booked": "#2563eb",
    "in-transit": "#f97316",
    "out-for-delivery": "#9333ea",
    "delivered": "#16a34a",
    "cancelled": "#6b7280"
};

export default function ParcelCard({
    trackingId,
    destinationCity,
    weightKg,
    serviceType,
    status,
    charge,
    onCancel
}) {

    return (
        <div className="parcel-card">

            <div className="card-header">
                <h3>{trackingId}</h3>

                <span
                    className="status-badge"
                    style={{
                        backgroundColor: statusColors[status]
                    }}
                >
                    {status}
                </span>
            </div>

            <p>Destination: {destinationCity}</p>
            <p>Weight: {weightKg} kg</p>
            <p>Service: {serviceType}</p>
            <p>Charge: ₹{charge}</p>

            {serviceType === "express" && (
                <span className="express-tag">
                    EXPRESS
                </span>
            )}

            {status === "booked" && (
                <button
                    className="cancel-button"
                    onClick={() => onCancel(trackingId)}
                >
                    Cancel Parcel
                </button>
            )}

        </div>
    );
}