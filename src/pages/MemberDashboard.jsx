import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/api";
import socket from "../socket/socket";
import { useAuth } from "../context/AuthContext";

function IncidentToast({ title, category, riskScore, severity, recommendation }) {
    return (
        <div>
            <strong>{title || "Incident Update"}</strong>
            <div>Category: {category || "Under review"}</div>
            <div>Risk Score: {riskScore ?? "-"}/100</div>
            <div>Severity: {severity || "-"}</div>
            <div>Recommendation: {recommendation || "Awaiting AI guidance."}</div>
        </div>
    );
}

function MemberDashboard() {
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();
    const { logout, role, userId } = useAuth();

    const getConfig = () => {
        const token = localStorage.getItem("token");

        return {
            headers: {
                Authorization: "Bearer " + token
            }
        };
    };

    const loadMyReports = async () => {
        try {
            const response = await api.get("/complaint/my", getConfig());

            setIncidents(response.data.incidents || []);
        } catch (error) {
            console.error("Member dashboard error:", error);
            toast.error("Could not load your incident reports.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMyReports();

        // Real-time notification: the backend now sends this event only
        // to this member's private room (joined in AuthContext), so no
        // client-side user_id filtering is needed anymore. We keep a
        // defensive check anyway in case of any legacy broadcast.
        const handleMemberNotification = (data) => {
            if (!data) return;

            if (userId && data.user_id && String(data.user_id) !== String(userId)) {
                return;
            }

            if (data.type === "status-change") {
                // Exact wording requested for status-change notifications.
                toast.info(data.message, { autoClose: 8000 });
            } else {
                toast.info(
                    <IncidentToast
                        title={data.title}
                        category={data.category}
                        riskScore={data.risk_score}
                        severity={data.severity}
                        recommendation={data.recommendation}
                    />,
                    { autoClose: 8000 }
                );
            }

            loadMyReports();
        };

        socket.on("member-notification", handleMemberNotification);

        return () => {
            socket.off("member-notification", handleMemberNotification);
        };
    }, [userId]);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    if (loading) {
        return (
            <div className="dashboard">
                <h2>Loading your reports...</h2>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <h1 className="title">Defence Cyber Portal</h1>

            <h3>Member Dashboard</h3>
            <p>Welcome. Track your submitted cyber incident reports and AI safety guidance.</p>

            <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
                <button onClick={() => navigate("/complaint")}>
                    Report New Incident
                </button>

                <button onClick={loadMyReports}>
                    Refresh My Reports
                </button>

                {role === "admin" && (
                    <button onClick={() => navigate("/admin-dashboard")}>
                        Open Admin Dashboard
                    </button>
                )}

                <button onClick={handleLogout}>
                    Logout
                </button>
            </div>

            <div className="table-container" style={{ overflowX: "auto" }}>
                <h2>My Submitted Incident Reports</h2>

                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Category</th>
                            <th>Risk Score</th>
                            <th>Severity</th>
                            <th>Status</th>
                            <th>AI Safety Recommendation</th>
                            <th>Evidence</th>
                            <th>Date</th>
                        </tr>
                    </thead>

                    <tbody>
                        {incidents.length === 0 ? (
                            <tr>
                                <td colSpan="9">
                                    No reports submitted yet. Click "Report New Incident" to submit one.
                                </td>
                            </tr>
                        ) : (
                            incidents.map((item) => (
                                <tr key={item.complaint_id}>
                                    <td>{item.complaint_id}</td>
                                    <td>{item.title}</td>
                                    <td>{item.category || "Under review"}</td>
                                    <td>
                                        {item.risk_score !== null && item.risk_score !== undefined
                                            ? item.risk_score + "/100"
                                            : "-"}
                                    </td>
                                    <td>{item.severity || "-"}</td>
                                    <td>{item.status || "Pending"}</td>
                                    <td style={{ minWidth: "280px" }}>
                                        {item.recommendation ||
                                            "Your report is under review. Preserve evidence and wait for safety guidance."}
                                    </td>
                                    <td>
                                        {item.screenshot ? (
                                            <a href={item.screenshot} target="_blank" rel="noreferrer">
                                                <img
                                                    src={item.screenshot}
                                                    alt="Incident evidence"
                                                    className="evidence-thumb"
                                                />
                                            </a>
                                        ) : (
                                            "-"
                                        )}
                                    </td>
                                    <td>
                                        {item.created_at
                                            ? new Date(item.created_at).toLocaleString()
                                            : "-"}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default MemberDashboard;
