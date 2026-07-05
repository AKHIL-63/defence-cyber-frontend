import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function TrendChart({ trends = [] }) {
  const data = {
    labels: trends.map((item) =>
      new Date(item.date).toLocaleDateString()
    ),
    datasets: [
      {
        label: "Daily Incidents",
        data: trends.map((item) => Number(item.total)),
        borderColor: "red",
        backgroundColor: "rgba(255,0,0,0.3)",
        tension: 0.3,
      },
    ],
  };

  return (
    <div className="chart-box">
      <h2>📈 Daily Incident Trend</h2>
      <Line data={data} />
    </div>
  );
}

export default TrendChart;
