'use client'

import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";
import { profitData } from "../data/dashboardData";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowTrendUp } from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../shared/ThemeProvider";

export default function Profit() {
  const { isDark } = useTheme();
  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-sm h-full">
      <p className="text-xs text-text-muted">Total Profit</p>
      <p className="text-2xl font-bold text-text-primary mt-1">$6,240</p>
      <div className="flex items-center gap-1 mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <FontAwesomeIcon icon={faArrowTrendUp} className="text-[11px]" />
        <span>+10.2% this week</span>
      </div>
      <div className="h-20 mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={profitData}>
            <Tooltip
              contentStyle={{
                fontSize: "11px",
                borderRadius: "6px",
                backgroundColor: isDark ? "#16161a" : "#ffffff",
                color: isDark ? "#f4f4f5" : "#0f172a",
                border: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
              }}
              formatter={(value) => [`$${value}`, "Profit"]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#06b6d4"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}