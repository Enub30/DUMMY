"use client";

import { FC } from "react";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

interface ReportCardProps {
  title: string;
  percentage: number;
  buttonText: string;
}

const ReportCard: FC<ReportCardProps> = ({ title, percentage, buttonText }) => {
  const data = {
    datasets: [
      {
        data: [percentage, 100 - percentage],
        backgroundColor: ["#2563EB", "#1E293B"], // blue + dark gray
        borderWidth: 0,
      },
    ],
  };

  const options: ChartOptions<"doughnut"> = {
    cutout: "75%",
    plugins: { tooltip: { enabled: false }, legend: { display: false } },
    responsive: true,
    maintainAspectRatio: false,
  };

  return (
    <div className="w-full h-full bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-2 flex flex-col items-center justify-between">
      {/* Title */}
      <p className="text-white  text-[12px] font-normal">{title}</p>

      {/* Doughnut Chart */}
      <div className="relative w-18 h-18">
        <Doughnut data={data} options={options} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-sm">
          {/* <p className="text-[8px]">Total</p> */}
          <p className="font-bold text-[12px]">{percentage}%</p>
        </div>
      </div>

      {/* Button */}
      {/* <button className="bg-gray-700/60 text-[10px] text-white font-normal rounded-md px-1 py-1 mt-0.5">
        {buttonText}
      </button> */}
    </div>
  );
};

export default ReportCard;
