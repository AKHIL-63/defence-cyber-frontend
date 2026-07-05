import { useState } from "react";
import api from "../api/api";

function ComplaintForm() {

    const [title, setTitle] = useState("");
    const [severity, setSeverity] = useState("LOW");

    const submitComplaint = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");

            await api.post("/complaints", {
                title,
                severity
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            alert("Complaint Submitted 🚀");

            setTitle("");

        } catch (err) {
            console.error(err);
            alert("Submission Failed ❌");
        }
    };

    return (
        <div style={styles.container}>

            <h2>🛡 Submit Complaint</h2>

            <form onSubmit={submitComplaint} style={styles.form}>

                <input
                    placeholder="Complaint Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    style={styles.input}
                />

                <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    style={styles.input}
                >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                </select>

                <button style={styles.button}>
                    Submit
                </button>

            </form>

        </div>
    );
}

const styles = {
    container: {
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background: "#0f172a",
        color: "white"
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        width: "300px"
    },
    input: {
        padding: "10px",
        borderRadius: "5px"
    },
    button: {
        padding: "10px",
        background: "#22c55e",
        color: "white",
        border: "none",
        cursor: "pointer"
    }
};

export default ComplaintForm;
