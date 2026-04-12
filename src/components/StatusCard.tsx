"use client";

import type { ReactNode } from "react";

interface StatusCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon?: ReactNode;
  trend?: "up" | "down" | "neutral";
  color?: "green" | "amber" | "red" | "blue" | "slate";
}

const colorMap = {
  green: "bg-green-50 border-green-200 text-green-700",
  amber: "bg-amber-50 border-amber-200 text-amber-700",
  red: "bg-red-50 border-red-200 text-red-700",
  blue: "bg-blue-50 border-blue-200 text-blue-700",
  slate: "bg-slate-50 border-slate-200 text-slate-700",
};

const iconBg = {
  green: "bg-green-100",
  amber: "bg-amber-100",
  red: "bg-red-100",
  blue: "bg-blue-100",
  slate: "bg-slate-100",
};

export default function StatusCard({
  title,
  value,
  unit,
  icon,
  color = "slate",
}: StatusCardProps) {
  return (
    <div className={`rounded-xl border p-4 ${colorMap[color]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium opacity-70 mb-1">{title}</p>
          <p className="text-2xl font-bold leading-tight">
            {value}
            {unit && <span className="text-sm font-normal ml-1">{unit}</span>}
          </p>
        </div>
        {icon && (
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg[color]}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
