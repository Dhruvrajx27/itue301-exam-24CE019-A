import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function BookParcelPage() {

    const [hubs, setHubs] = useState([]);
    const [originHubId, setOriginHubId] = useState("");
    const [destinationCity, setDestinationCity] = useState("");
    const [weightKg, setWeightKg] = useState("");
    const [serviceType, setServiceType] = useState("standard");

    const [error, setError] = useState("");
    const [trackingId, setTrackingId] = useState("");
    const [loading, setLoading] = useState(false);

    const { token, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        api.get("/hubs")
            .then(response => {
                setHubs(
                    response.data.hubs.filter(
                        hub => hub.isOperational
                    )
                );
            })
            .catch(() => {
                setError("Unable to load hubs");
            });
    }, []);

    // Derived charge, not separate state
    const estimatedCharge = Math.round(
        (50 + 20 * Number(weightKg)) *
        (serviceType === "express" ? 1.5 : 1)
    );

    async function handleSubmit(e) {
        e.preventDefault();

        setError("");
        setTrackingId("");
        setLoading(true);

        try {
            const response = await api.post(
                "/parcels",
                {
                    originHubId,
                    destinationCity,
                    weightKg: Number(weightKg),
                    serviceType
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setTrackingId(response.data.trackingId);

        } catch (err) {

            if (err.response?.status === 401) {
                logout();
                navigate("/");
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to book parcel"
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="form-container">

            <h2>Book a Parcel</h2>

            {error && <p className="error">{error}</p>}

            {trackingId && (
                <div className="success">
                    Parcel booked successfully!
                    <p>Tracking ID: {trackingId}</p>
                </div>
            )}

            <form onSubmit={handleSubmit}>

                <label>Origin Hub</label>

                <select
                    value={originHubId}
                    onChange={e => setOriginHubId(e.target.value)}
                    required
                >
                    <option value="">Select Hub</option>

                    {hubs.map(hub => (
                        <option key={hub._id} value={hub._id}>
                            {hub.name}
                        </option>
                    ))}
                </select>

                <label>Destination City</label>

                <input
                    value={destinationCity}
                    onChange={e => setDestinationCity(e.target.value)}
                    required
                />

                <label>Weight (kg)</label>

                <input
                    type="number"
                    min="0.1"
                    max="30"
                    step="0.1"
                    value={weightKg}
                    onChange={e => setWeightKg(e.target.value)}
                    required
                />

                <label>Service Type</label>

                <select
                    value={serviceType}
                    onChange={e => setServiceType(e.target.value)}
                >
                    <option value="standard">Standard</option>
                    <option value="express">Express</option>
                </select>

                <div className="estimate">
                    Estimated Charge: ₹{estimatedCharge}
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Booking..." : "Book Parcel"}
                </button>

            </form>

        </div>
    );
}