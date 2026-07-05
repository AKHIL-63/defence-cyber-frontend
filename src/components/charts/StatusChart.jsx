import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

function StatusChart({ stats }) {
  const data = {
    labels: ["Pending", "In Progress", "Resolved"],
    datasets: [
      {
        label: "Complaints",
        data: [
          Number(stats.status_breakdown.pending),
          Number(stats.status_breakdown.in_progress),
          Number(stats.status_breakdown.resolved),
        ],
      },
    ],
  };

  return (
    <div className="chart-box">
      <h2>📊 Status Distribution</h2>
      <Bar data={data} />
    </div>
  );
}

export default StatusChart;
