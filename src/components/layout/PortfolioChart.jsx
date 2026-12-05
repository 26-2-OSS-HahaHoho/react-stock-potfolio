import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";
import { Pie } from "react-chartjs-2";
import { useCrypto } from "../../context/crypto-context";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function PortfolioChart() {
  const { assets } = useCrypto();

  const data = {
    labels: assets.map((a) => a.name),
    datasets: [
      {
        label: "₩",
        data: assets.map((a) => a.totalAmount),
        backgroundColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)",
        ],
      },
    ],
  };
  return (
    // 크기를 정하는 상자: Chart.js는 이 상자 크기에 맞춰 그림
    <div
      style={{
        position: "relative", // Chart.js가 크기를 잴 때 필요
        height: 480,
        maxWidth: 480,
        width: "100%",
        margin: "0 auto 1rem",
      }}
    >
      <Pie
        data={data}
        options={{
          maintainAspectRatio: false, // 가로 기준 1:1 비율을 끄고 상자 높이를 따름
          plugins: { legend: { position: "bottom" } },
        }}
      />
    </div>
  );
}
