import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { login } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email,
                password
            });

            console.log("LOGIN RESPONSE:", response.data);

            const data = response.data || {};

            const token = data.token;
            const role =
                data.user?.role ||
                data.role ||
                "user";

            if (!token) {
                toast.error("Login failed. Token not received from backend.");
                return;
            }

            login(token, role);

            toast.success("Login successful.");

            if (role.toLowerCase() === "admin") {
                navigate("/admin-dashboard");
            } else {
                navigate("/member-dashboard");
            }
        } catch (err) {
            console.error("LOGIN ERROR:", err);

            toast.error(
                err.response?.data?.message ||
                "Login failed. Check your email and password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <form className="login-box" onSubmit={handleLogin}>
                <h1>🛡 Defence Cyber Portal</h1>

                <p className="login-subtitle">
                    AI Enabled Cyber Incident & Safety Portal
                </p>

                <label>Email Address</label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "🔐 Login"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/register")}
                >
                    👤 New Member? Register Here
                </button>
            </form>
        </div>
    );
}

export default Login;
