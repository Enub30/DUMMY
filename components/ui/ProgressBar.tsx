import React from "react";
import { FileText } from "lucide-react";
import clsx from "clsx";

interface ProgressBarProps {
  label?: string;
  percentage: number; // 0–100
  color?: string; // Tailwind classes or custom gradient
  showReportIcon?: boolean;
  onReportClick?: () => void;
  className?: string; // For external positioning (e.g., ml-auto in header)
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  percentage,
  color = "bg-gradient-to-r from-red-500 via-purple-600 to-blue-600",
  showReportIcon = false,
  onReportClick,
  className = "",
}) => {
  // Clamp percentage to avoid overflow
  const safePercentage = Math.min(Math.max(percentage, 0), 100);

  return (
    <div className={clsx("flex items-center gap-3 group", className)}>
      {/* Label (optional) */}
      {label && (
        <span className="text-sm text-white/80 whitespace-nowrap">{label}</span>
      )}

      {/* Progress track */}
      <div className="flex-1 relative min-w-[150px]">
        <div
          className="w-full h-3 bg-gray-700 rounded-full overflow-hidden shadow 
                     hover:scale-105 hover:shadow-lg transition-all duration-300 ease-out"
        >
          {/* Progress fill */}
          <div
            className={clsx(
              "h-full transition-all duration-300 rounded-full group-hover:brightness-110 group-hover:shadow-inner",
              color
            )}
            style={{ width: `${safePercentage}%` }}
          />
          {/* Glowing sphere indicator */}
          <div
            className="absolute top-1/2 w-4 h-4 rounded-full shadow-lg transition-all duration-300
                       group-hover:scale-125 group-hover:shadow-xl group-hover:shadow-white/50"
            style={{
              left: `${safePercentage}%`,
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0.1) 100%)",
              boxShadow:
                "0 0 10px rgba(255,255,255,0.6), 0 0 20px rgba(255,255,255,0.3), 0 0 30px rgba(255,255,255,0.1)",
            }}
          />
        </div>
      </div>

      {/* Report icon */}
      {showReportIcon && (
        <button
          onClick={onReportClick}
          className="flex-shrink-0 group/icon"
        >
          <FileText
            className="h-7 w-7 text-blue-400 cursor-pointer 
                       group-hover/icon:text-blue-300 group-hover/icon:scale-110 
                       group-hover/icon:rotate-3 transition-all duration-300 ease-out
                       group-hover/icon:drop-shadow-lg group-hover/icon:drop-shadow-blue-400/50"
          />
        </button>
      )}
    </div>
  );
};

export default ProgressBar;
