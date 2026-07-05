import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Complaint from "./pages/Complaint";
import Dashboard from "./components/Dashboard";
import MemberDashboard from "./pages/MemberDashboard";
import AdminPanel from "./pages/AdminPanel";

function ProtectedRoute({ children }) {
const { token } = useAuth();

if (!token) {
    return <Navigate to="/login" replace />;
}

return children;

}

function HomeRoute() {
const { role } = useAuth();

if (role === "admin") {
    return <Navigate to="/admin-dashboard" replace />;
}

return <Navigate to="/member-dashboard" replace />;

}

function App() {
return ( <Routes>
<Route path="/login" element={<Login />} />
<Route path="/register" element={<Register />} />

        <Route
            path="/"
            element={
                <ProtectedRoute>
                    <HomeRoute />
                </ProtectedRoute>
            }
        />

        <Route
            path="/member-dashboard"
            element={
                <ProtectedRoute>
                    <MemberDashboard />
                </ProtectedRoute>
            }
        />

        <Route
            path="/admin-dashboard"
            element={
                <ProtectedRoute>
                    <Dashboard />
                </ProtectedRoute>
            }
        />

        <Route
            path="/admin"
            element={
                <ProtectedRoute>
                    <AdminPanel />
                </ProtectedRoute>
            }
        />

        <Route
            path="/complaint"
            element={
                <ProtectedRoute>
                    <Complaint />
                </ProtectedRoute>
            }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
);

}

export default App;

