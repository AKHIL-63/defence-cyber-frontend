import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { toast } from "react-toastify";
import "../App.css";

function SubmissionToast({ title, category, riskScore, severity, recommendation }) {
    return (
        <div>
            <strong>Incident Submitted: {title}</strong>
            <div>AI Threat Category: {category}</div>
            <div>Risk Score: {riskScore}/100</div>
            <div>Severity: {severity}</div>
            <div>Recommendation: {recommendation}</div>
        </div>
    );
}

function Complaint() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [severity, setSeverity] = useState("LOW");
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem("token");

            const res = await api.post(
                "/complaint",
                {
                    title,
                    description,
                    severity
                },
                {
                    headers: {
                        Authorization: "Bearer " + token
                    }
                }
            );

            const complaint = res.data.complaint || res.data;

            const result = {
                title: complaint.title || title,
                category: complaint.category || "Under Review",
                riskScore: complaint.risk_score ?? "Not Available",
                severity: complaint.severity || severity,
                recommendation:
                    complaint.recommendation ||
                    "Your report was received. Preserve evidence and wait for security guidance."
            };

            setAnalysis(result);

            // In-app notification with the full AI risk analysis, as required.
            // Real-time delivery of this same data to the member's other
            // sessions/devices is handled via the "member-notification"
            // Socket.IO event, listened to in MemberDashboard.jsx.
            toast.success(
                <SubmissionToast
                    title={result.title}
                    category={result.category}
                    riskScore={result.riskScore}
                    severity={result.severity}
                    recommendation={result.recommendation}
                />,
                { autoClose: 8000 }
            );
        } catch (err) {
            console.error(err);

            toast.error(
                err.response?.data?.message ||
                "Complaint submission failed"
            );
        } finally {
            setLoading(false);
        }
    };

    if (analysis) {
        return (
            <div className="complaint-page">
                <div className="complaint-form ai-result-card">
                    <h2>AI Safety Alert</h2>

                    <p className="success-text">
                        Your cyber incident was submitted successfully.
                    </p>

                    <div className="analysis-grid">
                        <div className="analysis-item">
                            <span>Threat Category</span>
                            <strong>{analysis.category}</strong>
                        </div>

                        <div className="analysis-item">
                            <span>Risk Score</span>
                            <strong>{analysis.riskScore}/100</strong>
                        </div>

                        <div className="analysis-item">
                            <span>Severity</span>
                            <strong>{analysis.severity}</strong>
                        </div>
                    </div>

                    <div className="ai-alert-box">
                        <strong>Recommended Action:</strong>
                        <p>{analysis.recommendation}</p>
                    </div>

                    <div className="complaint-actions">
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                        >
                            Go to My Dashboard
                        </button>

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={() => {
                                setTitle("");
                                setDescription("");
                                setSeverity("LOW");
                                setAnalysis(null);
                            }}
                        >
                            Report Another Incident
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="complaint-page">
            <form className="complaint-form" onSubmit={handleSubmit}>
                <h2>Report Cyber Incident</h2>

                <label>Incident Title</label>

                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Example: Suspicious Army update APK"
                    required
                />

                <label>Description</label>

                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the cyber incident in detail"
                    required
                />

                <label>Severity</label>

                <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                </select>

                <button type="submit" disabled={loading}>
                    {loading
                        ? "Analyzing Incident..."
                        : "Submit & Get AI Safety Guidance"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/")}
                >
                    Back to Dashboard
                </button>
            </form>
        </div>
    );
}

export default Complaint;
