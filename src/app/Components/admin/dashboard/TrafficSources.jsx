'use client'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { trafficData } from "../data/dashboardData";
import { useTheme } from "../shared/ThemeProvider";

export default function TrafficSources() {
  const { isDark } = useTheme();
  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-sm h-full">
      <h3 className="text-sm font-semibold text-text-primary">Traffic Sources</h3>
      <p className="text-xs text-text-muted mt-0.5 mb-3">Visitor acquisition breakdown</p>

      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={trafficData}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
          >
            {trafficData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              fontSize: "12px",
              borderRadius: "8px",
              backgroundColor: isDark ? "#16161a" : "#ffffff",
              color: isDark ? "#f4f4f5" : "#0f172a",
              border: `1px solid ${isDark ? "#27272a" : "#e2e8f0"}`,
            }}
            formatter={(value, name) => [`${value}%`, name]}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="space-y-2 mt-2">
        {trafficData.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: item.color }} />
              <span className="text-text-secondary">{item.name}</span>
            </div>
            <span className="font-semibold text-text-primary">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
