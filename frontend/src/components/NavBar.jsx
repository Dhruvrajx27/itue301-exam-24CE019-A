import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {

    const { customer, role, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/");
    }

    return (
        <nav className="navbar">

            <h2>SwiftParcel</h2>

            {customer && (
                <div className="nav-links">

                    {role === "customer" && (
                        <>
                            <Link to="/book">
                                Book Parcel
                            </Link>

                            <Link to="/my-parcels">
                                My Parcels
                            </Link>
                        </>
                    )}

                    {role === "agent" && (
                        <Link to="/agent">
                            Agent Panel
                        </Link>
                    )}

                    <span>{customer.name}</span>

                    <button onClick={handleLogout}>
                        Logout
                    </button>

                </div>
            )}

        </nav>
    );
}