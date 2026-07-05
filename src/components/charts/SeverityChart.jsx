import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

function SeverityChart({ stats }) {
  const data = {
    labels: ["Critical", "High", "Medium", "Low"],
    datasets: [
      {
        data: [
          Number(stats.severity_breakdown.critical),
          Number(stats.severity_breakdown.high),
          Number(stats.severity_breakdown.medium),
          Number(stats.severity_breakdown.low),
        ],
      },
    ],
  };

  return (
    <div className="chart-box">
      <h2>🥧 Severity Distribution</h2>
      <Pie data={data} />
    </div>
  );
}

export default SeverityChart;
