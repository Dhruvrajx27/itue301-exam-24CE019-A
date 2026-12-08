/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [customer, setCustomer] = useState(() => {
        return JSON.parse(localStorage.getItem("customer") || "null");
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("token");
    });

    const role = customer?.role || null;

    function login(customerData, jwtToken) {
        setCustomer(customerData);
        setToken(jwtToken);

        localStorage.setItem(
            "customer",
            JSON.stringify(customerData)
        );

        localStorage.setItem("token", jwtToken);
    }

    function logout() {
        setCustomer(null);
        setToken(null);

        localStorage.removeItem("customer");
        localStorage.removeItem("token");
    }

    return (
        <AuthContext.Provider
            value={{ customer, token, role, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}