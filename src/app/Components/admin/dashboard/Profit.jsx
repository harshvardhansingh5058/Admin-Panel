'use client'

import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";
import { profitData } from "../data/dashboardData";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowTrendUp } from "@fortawesome/free-solid-svg-icons";

export default function Profit() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm h-full">
      <p className="text-xs text-gray-500">Total Profit</p>
      <p className="text-2xl font-bold text-gray-800 mt-1">$6,240</p>
      <div className="flex items-center gap-1 mt-1 text-xs font-medium text-emerald-600">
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
                border: "1px solid #e2e8f0",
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