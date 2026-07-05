import { createContext, useContext, useState, useEffect } from "react";
import socket from "../socket/socket";

const AuthContext = createContext();

// Decodes the payload of a JWT without needing an extra npm package.
// Returns null if the token is missing or malformed.
function decodeToken(jwtToken) {
    try {
        const payload = jwtToken.split(".")[1];
        const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
        const decoded = JSON.parse(atob(normalized));
        return decoded;
    } catch (err) {
        return null;
    }
}

export const AuthProvider = ({ children }) => {

    const [token, setToken] = useState(null);
    const [role, setRole] = useState(null);
    const [userId, setUserId] = useState(null);

    // AUTO LOAD FROM LOCALSTORAGE
    useEffect(() => {
        const savedToken = localStorage.getItem("token");
        const savedRole = localStorage.getItem("role");

        if (savedToken) {
            setToken(savedToken);

            const decoded = decodeToken(savedToken);
            if (decoded?.id) {
                setUserId(decoded.id);
            }
        }

        if (savedRole) setRole(savedRole);

    }, []);

    // Join a private Socket.IO room for this user as soon as we know
    // their id, so the backend can send notifications to this member
    // only (instead of broadcasting to every connected client). Also
    // re-joins automatically if the socket reconnects.
    useEffect(() => {
        if (!userId) return;

        const joinRoom = () => socket.emit("join", userId);

        joinRoom();
        socket.on("connect", joinRoom);

        return () => {
            socket.off("connect", joinRoom);
        };
    }, [userId]);

    // LOGIN FUNCTION (supports role + decodes user id)
    const login = (jwtToken, userRole) => {

        localStorage.setItem("token", jwtToken);
        localStorage.setItem("role", userRole);

        setToken(jwtToken);
        setRole(userRole);

        const decoded = decodeToken(jwtToken);
        if (decoded?.id) {
            setUserId(decoded.id);
        }
    };

    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("role");

        setToken(null);
        setRole(null);
        setUserId(null);
    };

    return (
        <AuthContext.Provider value={{ token, role, userId, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
