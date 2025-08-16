import React from "react";
import { Doughnut } from "react-chartjs-2";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,

} from "chart.js";

import type { ChartData, ChartOptions } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

interface DonutChartProps {
  label: string;
  data: number[]; // If only first value (or second is 0), treat as percent 0-100
  colors: string[];
  onUnlock?: (roleName: string) => void;
}

const DonutChartCard: React.FC<DonutChartProps> = ({ label, data, colors, onUnlock }) => {
  const total = data.reduce((a, b) => a + b, 0);
  const completed = data[0] ?? 0;
  let percent: number;
  let chartValues: number[];

  // Normalize values so a single number or [x, 0] is treated as x%
  if ((data.length === 1 || (data.length >= 2 && (data[1] ?? 0) === 0)) && completed >= 0 && completed <= 100) {
    percent = Math.round(completed);
    chartValues = [percent, 100 - percent];
  } else if (total > 0) {
    percent = Math.round((completed / total) * 100);
    const remaining = Math.max(0, total - completed);
    chartValues = [completed, remaining];
  } else {
    percent = 0;
    chartValues = [0, 100];
  }

  const normalizedLabel: string = label.trim().toLowerCase();
  const labelToUnlockText: Record<string, string> = {
    executive: "Unlock CEO",
    finance: "Unlock CFO",
    marketing: "Unlock CMO",
    technology: "Unlock CTO",
  };
  const roleUnlockText: string = labelToUnlockText[normalizedLabel] ?? "Unlock";
  const labelToRoleName: Record<string, string> = {
    executive: "CEO",
    finance: "CFO",
    marketing: "CMO",
    technology: "CTO",
  };
  const roleName: string | undefined = labelToRoleName[normalizedLabel];

  const chartData: ChartData<"doughnut", number[], string> = {
    labels: ["Completed", "Remaining"],
    datasets: [
      {
        data: chartValues,
        backgroundColor: [
          colors[0] ?? "#2563eb",
          colors[1] ?? "#334155",
        ],
        borderWidth: 0,
      },
    ],
  };

  const options: ChartOptions<"doughnut"> = {
    cutout: "70%",
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    maintainAspectRatio: false,
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl w-[120px] h-[140px] p-3 flex flex-col items-center justify-between shadow-sm">
      <span className="text-[11px] text-slate-200 font-medium text-center">
        {label}
      </span>

      <div className="relative w-[75px] h-[75px]">
        <Doughnut data={chartData} options={options} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-8 w-8 rounded-full flex flex-col items-center justify-center">
            <span className="text-[9px] leading-none text-slate-300">Total</span>
            <span className="text-[11px] font-semibold text-white leading-tight">{percent}%</span>
          </div>
        </div>
      </div>

      <button
        className="mt-1 rounded-full bg-emerald-200/90 font-bold text-slate-900 text-[10px] px-3 py-1 shadow hover:bg-emerald-200 cursor-pointer"
        onClick={() => {
          if (onUnlock && roleName) {
            onUnlock(roleName);
          }
        }}
        aria-label={roleUnlockText}
        title={roleUnlockText}
      >
        {roleUnlockText}
      </button>
    </div>
  );
};

export default DonutChartCard;

