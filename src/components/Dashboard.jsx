import socket from "../socket/socket";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { exportCSV } from "../utils/export";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const STATUS_OPTIONS = ["Pending", "In Review", "Resolved", "Closed"];

function Dashboard() {
    const { logout, role } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        severity_breakdown: { critical: 0, high: 0, medium: 0, low: 0 }
    });

    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const getConfig = () => ({
        headers: {
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    });

    const loadDashboard = async () => {
        try {
            setLoading(true);

            if (role === "admin") {
                const dashboardRes = await api.get("/admin/dashboard", getConfig());
                const latestRes = await api.get("/admin/latest", getConfig());

                const dashboardData = dashboardRes.data || {};

                setStats({
                    severity_breakdown:
                        dashboardData.severity_breakdown ||
                        dashboardData.severity || {
                            critical: 0,
                            high: 0,
                            medium: 0,
                            low: 0
                        }
                });

                setIncidents(latestRes.data?.incidents || latestRes.data || []);
            } else {
                const myReports = await api.get("/complaint/my", getConfig());
                const memberIncidents = myReports.data?.incidents || [];

                setIncidents(memberIncidents);

                const counts = { critical: 0, high: 0, medium: 0, low: 0 };

                memberIncidents.forEach((item) => {
                    const level = String(item.severity || "LOW").toLowerCase();
                    if (counts[level] !== undefined) counts[level] += 1;
                });

                setStats({ severity_breakdown: counts });
            }
        } catch (err) {
            console.error("Dashboard load error:", err);
            toast.error("Dashboard load failed. Check backend terminal.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();

        socket.on("new-complaint", loadDashboard);
        socket.on("status-update", loadDashboard);

        return () => {
            socket.off("new-complaint", loadDashboard);
            socket.off("status-update", loadDashboard);
        };
    }, [role]);

    const categoryCounts = useMemo(() => {
        const counts = {};

        incidents.forEach((item) => {
            const category = item.category || "Others";
            counts[category] = (counts[category] || 0) + 1;
        });

        return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    }, [incidents]);

    const recentActivity = incidents.slice(0, 5);

    const total = incidents.length || 0;
    const critical = stats.severity_breakdown?.critical || 0;
    const high = stats.severity_breakdown?.high || 0;
    const medium = stats.severity_breakdown?.medium || 0;
    const low = stats.severity_breakdown?.low || 0;

    const severityClass = (severity) =>
        String(severity || "LOW").toLowerCase();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // Admin-only: change an incident's status. Reuses the existing
    // PATCH /api/complaint/:id endpoint, which is already locked down
    // to admins by the isAdmin middleware on the backend. The backend
    // takes care of notifying the member who submitted the incident.
    const handleStatusChange = async (complaintId, newStatus) => {
        if (role !== "admin") return;

        setUpdatingId(complaintId);

        try {
            await api.patch(
                `/complaint/${complaintId}`,
                { status: newStatus },
                getConfig()
            );

            setIncidents((prev) =>
                prev.map((item) =>
                    item.complaint_id === complaintId
                        ? { ...item, status: newStatus }
                        : item
                )
            );

            toast.success(`Incident #${complaintId} status set to ${newStatus}.`);
        } catch (err) {
            console.error("Status update error:", err);
            toast.error(
                err.response?.data?.message || "Could not update incident status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return (
            <div className="soc-loading">
                Loading Secure Defence Dashboard...
            </div>
        );
    }

    return (
        <div className="soc-shell">
            <aside className="soc-sidebar">
                <div className="brand-block">
                    <div className="emblem">🛡</div>
                    <div>
                        <h2>DEFENCE CYBER PORTAL</h2>
                        <p>CERT-ARMY</p>
                    </div>
                </div>

                <nav className="soc-nav">
                    <button className="nav-active" onClick={() => navigate("/")}>
                        ⌂ <span>Dashboard</span>
                    </button>

                    <button onClick={() => navigate("/complaint")}>
                        ✈ <span>Report Incident</span>
                    </button>

                    <button onClick={() => navigate("/")}>
                        ▣ <span>My Reports</span>
                    </button>

                    <button onClick={() => toast.info("Threat intelligence module coming soon.")}>
                        ⛨ <span>Threat Intelligence</span>
                    </button>

                    {role === "admin" && (
                        <>
                            <button onClick={() => navigate("/admin")}>
                                ♙ <span>Users</span>
                            </button>

                            <button onClick={() => navigate("/admin")}>
                                ⚙ <span>Admin Panel</span>
                            </button>
                        </>
                    )}

                    <button onClick={() => exportCSV(incidents)}>
                        ⇩ <span>Export CSV</span>
                    </button>

                    <button onClick={() => toast.info("Settings module coming soon.")}>
                        ⚙ <span>Settings</span>
                    </button>
                </nav>

                <div className="patriot-card">
                    <div className="flag">🇮🇳</div>
                    <p className="together">WE STAND TOGETHER</p>
                    <div className="soldiers">♟ ♟ ♟</div>
                    <h3>JAI HIND</h3>
                    <p>VIGILANT. SECURE. VICTORIOUS.</p>
                </div>
            </aside>

            <main className="soc-main">
                <header className="soc-header">
                    <div>
                        <h1>AI-ENABLED CYBER INCIDENT & SAFETY PORTAL</h1>
                        <p>🛡 SECURING INDIA. PROTECTING OUR HEROES.</p>
                    </div>

                    <div className="profile-area">
                        <div className="notification-bell">
                            🔔
                            <span>{critical + high}</span>
                        </div>

                        <div className="profile-shield">🛡</div>

                        <div>
                            <strong>{role === "admin" ? "Admin" : "Member"}</strong>
                            <small>{role === "admin" ? "Administrator" : "Defence User"}</small>
                        </div>

                        <button className="logout-icon" onClick={handleLogout}>
                            ⌄
                        </button>
                    </div>
                </header>

                <div className="soc-content">
                    <section className="dashboard-grid">
                        <div className="main-column">
                            <div className="stat-grid">
                                <StatCard
                                    icon="!"
                                    label="Critical"
                                    value={critical}
                                    subtitle="High Priority Threats"
                                    color="critical"
                                />
                                <StatCard
                                    icon="⚔"
                                    label="High"
                                    value={high}
                                    subtitle="Active Threats"
                                    color="high"
                                />
                                <StatCard
                                    icon="✦"
                                    label="Medium"
                                    value={medium}
                                    subtitle="Under Monitoring"
                                    color="medium"
                                />
                                <StatCard
                                    icon="✓"
                                    label="Low"
                                    value={low}
                                    subtitle="Low Risk Incidents"
                                    color="low"
                                />
                            </div>

                            <div className="chart-row">
                                <section className="soc-panel trend-panel">
                                    <div className="panel-title-row">
                                        <h3>DAILY INCIDENT TREND</h3>
                                        <button>Last 7 Days⌄</button>
                                    </div>

                                    <div className="fake-chart">
                                        <div className="chart-y">
                                            <span>100</span>
                                            <span>80</span>
                                            <span>60</span>
                                            <span>40</span>
                                            <span>20</span>
                                            <span>0</span>
                                        </div>

                                        <svg viewBox="0 0 700 230" preserveAspectRatio="none">
                                            <defs>
                                                <linearGradient id="greenArea" x1="0" x2="0" y1="0" y2="1">
                                                    <stop offset="0%" stopColor="#27e96c" stopOpacity="0.28" />
                                                    <stop offset="100%" stopColor="#27e96c" stopOpacity="0" />
                                                </linearGradient>
                                            </defs>
                                            <path
                                                d="M0,195 L80,140 L160,35 L240,125 L320,115 L400,145 L480,105 L560,175 L640,30 L700,55 L700,230 L0,230 Z"
                                                fill="url(#greenArea)"
                                            />
                                            <path
                                                d="M0,195 L80,140 L160,35 L240,125 L320,115 L400,145 L480,105 L560,175 L640,30 L700,55"
                                                fill="none"
                                                stroke="#37e870"
                                                strokeWidth="4"
                                            />
                                        </svg>

                                        <div className="chart-x">
                                            <span>01 Jul</span>
                                            <span>02 Jul</span>
                                            <span>03 Jul</span>
                                            <span>04 Jul</span>
                                            <span>05 Jul</span>
                                            <span>06 Jul</span>
                                            <span>07 Jul</span>
                                        </div>
                                    </div>
                                </section>

                                <section className="soc-panel category-panel">
                                    <h3>INCIDENTS BY CATEGORY</h3>

                                    <div className="donut-layout">
                                        <div
                                            className="donut"
                                            style={{
                                                background: `conic-gradient(
                                                    #ef2b2b 0deg 90deg,
                                                    #ff7900 90deg 180deg,
                                                    #ffb000 180deg 240deg,
                                                    #087ed1 240deg 295deg,
                                                    #2dbb42 295deg 360deg
                                                )`
                                            }}
                                        >
                                            <div>
                                                <strong>{total}</strong>
                                                <span>Total</span>
                                            </div>
                                        </div>

                                        <div className="legend-list">
                                            {categoryCounts.length === 0 ? (
                                                <p>No incident data available.</p>
                                            ) : (
                                                categoryCounts.slice(0, 5).map(([category, count], index) => (
                                                    <div key={category}>
                                                        <span className={`legend-dot dot-${index}`}></span>
                                                        <span>{category}</span>
                                                        <strong>
                                                            {count} ({total ? ((count / total) * 100).toFixed(1) : 0}%)
                                                        </strong>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </section>
                            </div>

                            <section className="soc-panel incidents-panel">
                                <div className="panel-title-row">
                                    <h3>
                                        {role === "admin"
                                            ? "LATEST INCIDENTS WITH AI RISK ANALYSIS"
                                            : "MY INCIDENTS WITH AI RISK ANALYSIS"}
                                    </h3>

                                    <button onClick={() => navigate("/complaint")}>
                                        VIEW ALL INCIDENTS
                                    </button>
                                </div>

                                <div className="soc-table-wrap">
                                    <table className="soc-table">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Title</th>
                                                <th>Category</th>
                                                <th>Risk Score</th>
                                                <th>Severity</th>
                                                <th>Status</th>
                                                <th>AI Recommendation</th>
                                                <th>Date</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {incidents.length === 0 ? (
                                                <tr>
                                                    <td colSpan="8" className="empty-row">
                                                        No incidents found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                incidents.map((item) => (
                                                    <tr key={item.complaint_id}>
                                                        <td>{item.complaint_id}</td>
                                                        <td>{item.title}</td>
                                                        <td>
                                                            <span className="category-tag">
                                                                {item.category || "Others"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="risk-score">
                                                                {item.risk_score ?? "-"}/100
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`severity-badge ${severityClass(item.severity)}`}>
                                                                {item.severity || "LOW"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {role === "admin" ? (
                                                                <select
                                                                    className="status-select"
                                                                    value={item.status || "Pending"}
                                                                    disabled={updatingId === item.complaint_id}
                                                                    onChange={(e) =>
                                                                        handleStatusChange(item.complaint_id, e.target.value)
                                                                    }
                                                                >
                                                                    {STATUS_OPTIONS.map((option) => (
                                                                        <option key={option} value={option}>
                                                                            {option}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <span className="pending-status">
                                                                    ● {item.status || "Pending"}
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="recommendation-cell">
                                                            {item.recommendation || "No recommendation available"}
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
                            </section>
                        </div>

                        <aside className="right-column">
                            <section className="soc-panel activity-panel">
                                <h3><span className="live-dot"></span> REAL-TIME ACTIVITY</h3>

                                {recentActivity.length === 0 ? (
                                    <p className="empty-activity">No live activity yet.</p>
                                ) : (
                                    recentActivity.map((item, index) => (
                                        <div className="activity-item" key={item.complaint_id}>
                                            <div className={`activity-icon icon-${index % 4}`}>
                                                {index % 4 === 0 ? "☣" : index % 4 === 1 ? "⚠" : index % 4 === 2 ? "✓" : "▣"}
                                            </div>

                                            <div>
                                                <strong>
                                                    {item.status === "Resolved"
                                                        ? "Incident Resolved"
                                                        : "New Incident Reported"}
                                                </strong>
                                                <p>{item.title}</p>
                                            </div>

                                            <small>
                                                {item.created_at
                                                    ? new Date(item.created_at).toLocaleTimeString([], {
                                                        hour: "2-digit",
                                                        minute: "2-digit"
                                                    })
                                                    : ""}
                                            </small>
                                        </div>
                                    ))
                                )}

                                <button className="full-width-btn" onClick={loadDashboard}>
                                    VIEW ALL ACTIVITY
                                </button>
                            </section>

                            <section className="soc-panel map-panel">
                                <h3>THREAT MAP</h3>

                                <div className="india-map">
                                    <div className="map-glow glow-one"></div>
                                    <div className="map-glow glow-two"></div>
                                    <div className="map-glow glow-three"></div>
                                    <div className="india-shape">🇮🇳</div>
                                </div>

                                <p>High Threat Regions</p>

                                <div className="region-tags">
                                    <span>J&K</span>
                                    <span>NE</span>
                                    <span>WB</span>
                                    <span>MH</span>
                                    <span>DL</span>
                                </div>

                                <button className="full-width-btn">
                                    VIEW FULL MAP
                                </button>
                            </section>

                            <section className="soc-panel quick-panel">
                                <h3>QUICK ACTIONS</h3>

                                <QuickAction
                                    icon="▣"
                                    title="REPORT NEW INCIDENT"
                                    subtitle="Report suspicious activity"
                                    onClick={() => navigate("/complaint")}
                                />

                                <QuickAction
                                    icon="⇩"
                                    title="EXPORT INCIDENTS"
                                    subtitle="Download CSV Report"
                                    onClick={() => exportCSV(incidents)}
                                />

                                <QuickAction
                                    icon="⛨"
                                    title="THREAT INTELLIGENCE"
                                    subtitle="View latest threat feeds"
                                    onClick={() => toast.info("Threat intelligence module coming soon.")}
                                />

                                {role === "admin" && (
                                    <QuickAction
                                        icon="♙"
                                        title="ADMIN PANEL"
                                        subtitle="Manage users and settings"
                                        onClick={() => navigate("/admin")}
                                    />
                                )}
                            </section>
                        </aside>
                    </section>
                </div>
            </main>
        </div>
    );
}

function StatCard({ icon, label, value, subtitle, color }) {
    return (
        <div className={`stat-card stat-${color}`}>
            <div className="shield-icon">{icon}</div>

            <div>
                <h4>{label}</h4>
                <strong>{value}</strong>
                <p>{subtitle}</p>
            </div>

            <div className="mini-wave"></div>
        </div>
    );
}

function QuickAction({ icon, title, subtitle, onClick }) {
    return (
        <button className="quick-action" onClick={onClick}>
            <span className="quick-icon">{icon}</span>

            <span>
                <strong>{title}</strong>
                <small>{subtitle}</small>
            </span>

            <b>→</b>
        </button>
    );
}

export default Dashboard;
