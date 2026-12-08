import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ParcelCard from "../components/ParcelCard";
import api from "../services/api";

export default function MyParcelsPage() {

    const [parcels, setParcels] = useState([]);
    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const { token, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {

        api.get("/parcels/my", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            setParcels(response.data.parcels);
        })
        .catch(err => {

            if (err.response?.status === 401) {
                logout();
                navigate("/");
                return;
            }

            setError(
                "Unable to load your parcels. Please try again."
            );
        })
        .finally(() => {
            setLoading(false);
        });

    }, [token, logout, navigate]);

    async function handleCancel(trackingId) {

        setError("");

        try {
            const response = await api.patch(
                `/parcels/${trackingId}/cancel`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedParcel = response.data.parcel;

            setParcels(previous =>
                previous.map(parcel =>
                    parcel.trackingId === trackingId
                        ? updatedParcel
                        : parcel
                )
            );

        } catch (err) {

            if (err.response?.status === 401) {
                logout();
                navigate("/");
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to cancel parcel"
            );
        }
    }

    // Client-side filtering without another API request
    const filteredParcels = filter === "All"
        ? parcels
        : parcels.filter(parcel => parcel.status === filter);

    return (
        <div className="page-container">

            <h2>My Parcels</h2>

            <div className="filter-container">

                <label>Filter by Status: </label>

                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                >
                    <option value="All">All</option>
                    <option value="booked">Booked</option>
                    <option value="in-transit">In Transit</option>
                    <option value="out-for-delivery">
                        Out for Delivery
                    </option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>

            </div>

            {loading && <p>Loading parcels...</p>}

            {error && <p className="error">{error}</p>}

            {!loading && !error && filteredParcels.length === 0 && (
                <p>No parcels found.</p>
            )}

            <div className="parcel-grid">

                {filteredParcels.map(parcel => (
                    <ParcelCard
                        key={parcel.trackingId}
                        trackingId={parcel.trackingId}
                        destinationCity={parcel.destinationCity}
                        weightKg={parcel.weightKg}
                        serviceType={parcel.serviceType}
                        status={parcel.status}
                        charge={parcel.charge}
                        onCancel={handleCancel}
                    />
                ))}

            </div>

        </div>
    );
}