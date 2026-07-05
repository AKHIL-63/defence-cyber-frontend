import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { toast } from "react-toastify";

function Register() {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const isValidEmail = (value) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    };

    const isValidPhone = (value) => {
        return /^[0-9]{10}$/.test(value);
    };

    const validateForm = () => {
        if (!fullName.trim()) {
            toast.error("Full name is required.");
            return false;
        }

        if (!email.trim() || !isValidEmail(email.trim())) {
            toast.error("A valid email address is required.");
            return false;
        }

        if (!phone.trim() || !isValidPhone(phone.trim())) {
            toast.error("Mobile number is required and must be exactly 10 digits.");
            return false;
        }

        if (!password || password.length < 6) {
            toast.error("Password is required and must be at least 6 characters.");
            return false;
        }

        return true;
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            await api.post("/auth/register", {
                full_name: fullName.trim(),
                email: email.trim().toLowerCase(),
                phone: phone.trim(),
                password
            });

            toast.success(
                "Registration successful. Your Defence Cyber Portal account has been created."
            );

            navigate("/login");
        } catch (err) {
            console.error("Registration error:", err);

            toast.error(
                err.response?.data?.message ||
                "Registration failed. Try another email."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <form className="login-box" onSubmit={handleRegister}>
                <h2>New Member Registration</h2>

                <p className="login-subtitle">
                    Create your Defence Cyber Portal account.
                </p>

                <label>Full Name</label>
                <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                />

                <label>Email Address</label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                />

                <label>Mobile Number</label>
                <input
                    type="tel"
                    value={phone}
                    onChange={(e) =>
                        setPhone(e.target.value.replace(/[^0-9]/g, "").slice(0, 10))
                    }
                    placeholder="Enter your 10-digit mobile number"
                    maxLength={10}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password (min 6 characters)"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Creating Account..." : "Register"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/login")}
                >
                    Already have an account? Login
                </button>
            </form>
        </div>
    );
}

export default Register;
